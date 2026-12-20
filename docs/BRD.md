# QuickTask - Mini Task Manager

## 1. Project Overview

QuickTask is a lightweight web app for creating and managing a personal task list. Users can add tasks with a priority, track whether each task is pending or completed, filter the list by status, and remove tasks they no longer need. Task data is saved in the browser so it remains available after a page reload.

## 2. Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | The app shall allow users to add a task with a required title of up to 60 characters and a priority of Low, Medium, or High. New tasks shall default to Medium priority. |
| FR-02 | The app shall show an inline validation error if the user submits a task with an empty title. |
| FR-03 | The app shall display tasks in a list showing each task's title, priority badge, status (Pending or Completed), and action buttons. |
| FR-04 | The app shall allow users to change a task's status between Pending and Completed using a checkbox or toggle button. |
| FR-05 | The app shall allow users to filter tasks by All, Pending, or Completed. |
| FR-06 | The app shall allow users to delete a task from the list. |

## 3. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | Task data shall persist in browser localStorage and remain available after the page is reloaded. |
| NFR-02 | The layout shall be responsive and usable on desktop and mobile devices. |

## 4. Out of Scope

- User login or accounts
- A backend database
- Task due dates

## 5. Acceptance Criteria

### FR-01: Add a task
- A task can be created with a title of 1–60 characters and a selected priority.
- If no priority is selected, the task is created with Medium priority.

### FR-02: Validate an empty title
- Submitting a blank or whitespace-only title shows an inline error.
- No task is added while the title is empty.

### FR-03: Display tasks
- Each task in the list shows its title, priority badge, status, and action buttons.

### FR-04: Change task status
- Activating a task's checkbox or toggle changes its status between Pending and Completed.
- The displayed status updates to match the selected state.

### FR-05: Filter tasks
- Selecting All, Pending, or Completed shows the matching tasks.
- All shows tasks of both statuses.

### FR-06: Delete a task
- Activating a task's delete action removes it from the list.
- The deleted task no longer appears in the list.