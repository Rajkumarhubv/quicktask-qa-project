# QuickTask - High-Level Test Scenarios

## Scope and application snapshot

These scenarios cover the requirements in [BRD.md](../docs/BRD.md) for the QuickTask web app. The live application at <https://rajkumarhubv.github.io/quicktask-qa-project/> was reviewed in its initial empty-list state; the page title, task title field, priority selector, Add task button, status filters, and empty state were visible. Scenarios below describe planned verification, not executed test results.

## Positive scenarios

- **FR-01:** Add a task with a valid title using each supported priority (Low, Medium, and High); confirm a new task defaults to Medium when the priority is not changed.
- **FR-03:** Confirm each task row displays its title, priority badge, Pending/Completed status, and task action buttons.
- **FR-04:** Use the checkbox or toggle to change a task from Pending to Completed and back; confirm the displayed status follows the selected state.
- **FR-05:** Use All to show both statuses, and Pending/Completed to show only matching tasks.
- **FR-06:** Delete a task and confirm it is removed from the visible list.

## Negative scenarios

- **FR-02:** Submit an empty or whitespace-only title; confirm an inline validation message appears and no task is created.
- **FR-02:** After the validation error, enter a valid title; confirm the error clears and the task can be added.
- **FR-01:** Attempt to enter more than 60 characters; confirm the title cannot exceed the specified maximum.

## Boundary scenarios

- **FR-01:** Add a one-character title and a title of exactly 60 characters; both should be accepted.
- **FR-01:** Try the 61-character boundary; the input and saved task title must remain within 60 characters.
- **FR-01:** Verify Low, Medium, and High are available and that Medium is selected by default.

## Persistence scenarios

- **NFR-01:** Create a task, change its status, reload the page, and confirm the task, priority, and status remain available from browser localStorage.

## Responsive UI scenarios

- **NFR-02:** At desktop width, verify the form, filters, task details, and actions are readable and usable without horizontal overflow.
- **NFR-02:** At mobile widths, verify the form and filters reflow, task content remains readable, and all controls remain reachable and usable.

## Requirement coverage

| Requirement | Covered by |
|---|---|
| FR-01 | TC_001–TC_004 |
| FR-02 | TC_005, TC_015 |
| FR-03 | TC_006 |
| FR-04 | TC_007–TC_008 |
| FR-05 | TC_009–TC_011 |
| FR-06 | TC_012 |
| NFR-01 | TC_013 |
| NFR-02 | TC_014 |
