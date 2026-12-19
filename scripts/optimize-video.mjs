import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"

const publicDirectory = path.resolve("public")
const MAX_WIDTH = 1920
const MAX_HEIGHT = 1080
const MAX_BITRATE = 3_500_000

function run(command, args, { captureOutput = false } = {}) {
  const result = spawnSync(command, args, {
    encoding: captureOutput ? "utf8" : undefined,
    stdio: captureOutput ? "pipe" : "inherit",
  })

  if (result.error) {
    throw new Error(`Could not run ${command}: ${result.error.message}`)
  }
  if (result.status !== 0) {
    throw new Error(
      `${command} failed${result.stderr ? `: ${result.stderr.trim()}` : ""}`
    )
  }

  return captureOutput ? result.stdout : ""
}

function probe(file) {
  const output = run(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=bit_rate",
      "-show_entries",
      "stream=codec_type,codec_name,width,height",
      "-of",
      "json",
      file,
    ],
    { captureOutput: true }
  )

  return JSON.parse(output)
}

function hasFastStart(file) {
  const descriptor = fs.openSync(file, "r")

  try {
    const fileSize = fs.fstatSync(descriptor).size
    let offset = 0
    let moovOffset = -1
    let mdatOffset = -1

    while (offset + 8 <= fileSize) {
      const header = Buffer.alloc(16)
      const bytesRead = fs.readSync(descriptor, header, 0, header.length, offset)
      if (bytesRead < 8) return false

      const size32 = header.readUInt32BE(0)
      const type = header.toString("ascii", 4, 8)
      const headerSize = size32 === 1 ? 16 : 8
      const boxSize =
        size32 === 1
          ? Number(header.readBigUInt64BE(8))
          : size32 === 0
            ? fileSize - offset
            : size32

      if (
        boxSize < headerSize ||
        !Number.isSafeInteger(boxSize) ||
        offset + boxSize > fileSize
      ) {
        return false
      }

      if (type === "moov" && moovOffset < 0) moovOffset = offset
      if (type === "mdat" && mdatOffset < 0) mdatOffset = offset
      offset += boxSize
    }

    return moovOffset >= 0 && mdatOffset >= 0 && moovOffset < mdatOffset
  } finally {
    fs.closeSync(descriptor)
  }
}

function isWebOptimized(file, metadata = probe(file)) {
  const video = metadata.streams.find((stream) => stream.codec_type === "video")
  const audio = metadata.streams.filter((stream) => stream.codec_type === "audio")
  const bitrate = Number(metadata.format.bit_rate)

  return (
    video?.codec_name === "h264" &&
    video.width <= MAX_WIDTH &&
    video.height <= MAX_HEIGHT &&
    audio.every((stream) => stream.codec_name === "aac") &&
    Number.isFinite(bitrate) &&
    bitrate <= MAX_BITRATE &&
    hasFastStart(file)
  )
}

function optimizeVideo(file) {
  const resolvedFile = path.resolve(file)
  const relativeToPublic = path.relative(publicDirectory, resolvedFile)

  if (
    !relativeToPublic ||
    relativeToPublic.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeToPublic)
  ) {
    throw new Error(`Video must be inside public/: ${file}`)
  }
  if (path.extname(resolvedFile).toLowerCase() !== ".mp4") {
    throw new Error(`Only MP4 video files are supported: ${file}`)
  }
  if (!fs.statSync(resolvedFile).isFile()) {
    throw new Error(`Not a file: ${file}`)
  }

  const sourceMetadata = probe(resolvedFile)
  if (isWebOptimized(resolvedFile, sourceMetadata)) {
    console.log(`Already web-optimized: ${file}`)
    return
  }

  const originalSize = fs.statSync(resolvedFile).size
  const hasAudio = sourceMetadata.streams.some(
    (stream) => stream.codec_type === "audio"
  )
  const temporaryFile = path.join(
    path.dirname(resolvedFile),
    `.${path.basename(resolvedFile, ".mp4")}.optimizing-${process.pid}.mp4`
  )

  try {
    run("ffmpeg", [
      "-hide_banner",
      "-y",
      "-i",
      resolvedFile,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-vf",
      `scale='min(${MAX_WIDTH},iw)':'min(${MAX_HEIGHT},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "23",
      "-maxrate",
      "3M",
      "-bufsize",
      "6M",
      "-pix_fmt",
      "yuv420p",
      ...(hasAudio ? ["-c:a", "aac", "-b:a", "128k"] : []),
      "-movflags",
      "+faststart",
      "-sn",
      temporaryFile,
    ])

    if (!isWebOptimized(temporaryFile)) {
      throw new Error(`Encoded file did not pass web-readiness checks: ${file}`)
    }

    fs.renameSync(temporaryFile, resolvedFile)
    const optimizedSize = fs.statSync(resolvedFile).size
    const reduction = Math.round((1 - optimizedSize / originalSize) * 100)
    console.log(
      `Optimized ${file}: ${(originalSize / 1_048_576).toFixed(1)} MB → ${(optimizedSize / 1_048_576).toFixed(1)} MB (${reduction}% smaller)`
    )
  } finally {
    if (fs.existsSync(temporaryFile)) fs.unlinkSync(temporaryFile)
  }
}

const files = process.argv.slice(2)

if (files.length === 0) {
  console.error(
    "Usage: npm run optimize:video -- public/projects/<slug>/<video>.mp4"
  )
  process.exitCode = 1
} else {
  try {
    run("ffmpeg", ["-version"], { captureOutput: true })
    run("ffprobe", ["-version"], { captureOutput: true })
    files.forEach(optimizeVideo)
  } catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}
