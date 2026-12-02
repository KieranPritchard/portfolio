---
title: "Hardware Request Workflow"
slug: hardware-request-workflow
category: automation
description: "A workflow that captures hardware requests from staff through a Microsoft Form and logs them to a spreadsheet for the IT team to pick up, so staff don’t have to raise a help-desk ticket for simple equipment requests."
tags:
  - Microsoft 365
  - Microsoft Power Platform
  - Microsoft Office
link: "#"
github: "#"
date: "2026-12-02"
coverImage: "/projects/hardware-request-workflow/hardware-request-workflow-1.png"
coverAlt: "Active directory lab project header"
---

## The Problem:

One of my first tasks on placement with the college’s IT support team was to build something they could roll out to staff to simplify equipment requests to the help-desk system.

## How It Works:

1. The user fills in their contact details and picks the type of hardware they need.
2. The form branches to a section for that hardware type, where they add specifics (for example, USB-C or Thunderbolt for a cable).
3. On submission, a Power Automate flow takes the response, formats it, and writes it to an Excel sheet for a team member to action.

![/projects/hardware-request-workflow/hardware-request-workflow-2.png](/projects/hardware-request-workflow/hardware-request-workflow-2.png)
![/projects/hardware-request-workflow/hardware-request-workflow-3.png](/projects/hardware-request-workflow/hardware-request-workflow-3.png)

## A Problem I Hit And Fixed:

Passing data from the form into the flow was the hardest part. Because each hardware type had its own set of questions, I kept getting “invalid reference” errors when referencing form values later in the flow. I fixed it by initialising a variable for every form value at the start of the flow instead of referencing the response directly further down. This removed the errors and made the rest of the flow easier to read.

## Outcome:
I built the full solution for the IT team. To my knowledge it is currently being used by the team for testing while they make some adjustments before they roll it out to the rest of the staff. It met the brief, and building it showed me the platform’s limits.

## What I'd Do Next:
- I’d rebuild it outside Microsoft 365. Branching forms with this many hardware types need more flexibility than is offered. Instead I’d build a Next.js form backed by a SQL Server database that:
Serves the list of items, rendered server-side so out-of-stock items never appear.
- Cleans and formats the data before storing it.
- Enters the request into the help-desk system automatically at the point of request.