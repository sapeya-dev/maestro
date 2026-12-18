# Screen Reader Audit Matrix (#75)

Manual assistive-technology verification plan for Maestro v1.0.0. Run each flow on real devices and record pass/fail notes directly in the matrix below.

## 1. Environments & Pre-flight

Start either the showcase or Storybook locally:

```bash
pnpm build && pnpm preview   # Showcase (default http://localhost:4173)
pnpm storybook               # Storybook (http://localhost:6006)
```

Useful showcase query parameters:

- `?theme=dark` — dark theme
- `?dir=rtl` — right-to-left layout
- `?reduced=true` — reduced motion mode
- `?density=compact` — compact density

| ID       | Screen Reader | OS / Device | Browser          | Tester | Date  | Status  |
| -------- | ------------- | ----------- | ---------------- | ------ | ----- | ------- |
| VO-MAC   | VoiceOver     | macOS       | Safari           | _TBD_  | _TBD_ | Pending |
| VO-IOS   | VoiceOver     | iOS         | Safari           | _TBD_  | _TBD_ | Pending |
| NVDA-WIN | NVDA          | Windows     | Chrome / Firefox | _TBD_  | _TBD_ | Pending |
| TB-AND   | TalkBack      | Android     | Chrome           | _TBD_  | _TBD_ | Pending |

## 2. Core Flows & Expected Announcements

### A. Form Controls & Validation

| #   | Component / Section                             | Flow                                                            | Expected Announcement & Focus                                                                  | VO-MAC | VO-IOS | NVDA-WIN | TB-AND |
| --- | ----------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------ | ------ | -------- | ------ |
| A1  | `Input` / `FieldMessage` (`#input`)             | Focus invalid email input, type valid email                     | Announces label, invalid state, and linked `aria-describedby` hint/error                       | [ ]    | [ ]    | [ ]      | [ ]    |
| A2  | `PasswordInput` (`#input`)                      | Toggle visibility button, type password                         | Toggle announces pressed/action state; strength rules update cleanly                           | [ ]    | [ ]    | [ ]      | [ ]    |
| A3  | `NumberInput` (`#input`)                        | Use ArrowUp/Down and stepper buttons                            | Announces formatted numeric value and unit/currency                                            | [ ]    | [ ]    | [ ]      | [ ]    |
| A4  | `RangeSlider` (`#slider`)                       | Tab to low and high thumbs, press ArrowRight/Left               | Both thumbs announce distinct accessible names, min/max, and updated value                     | [ ]    | [ ]    | [ ]      | [ ]    |
| A5  | `Select` / `Combobox` (`#select`, `#mol-combo`) | Open listbox, arrow through options, select, Escape             | Announces expanded state, active option, selected value, returns focus to trigger              | [ ]    | [ ]    | [ ]      | [ ]    |
| A6  | `Form` (`#org-form`)                            | Submit with empty name & bad email, activate first error button | Focus moves to `role="alert"` summary; activating an error item moves focus to `#sc-form-name` | [ ]    | [ ]    | [ ]      | [ ]    |

### B. Overlays & Focus Management

| #   | Component / Section                                  | Flow                                             | Expected Announcement & Focus                                                                   | VO-MAC | VO-IOS | NVDA-WIN | TB-AND |
| --- | ---------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------ | ------ | -------- | ------ |
| B1  | `Dialog` (`#mol-dialog`)                             | Open dialog, Tab through controls, press Escape  | Announces `dialog` role + title/description; focus stays trapped; Escape restores trigger focus | [ ]    | [ ]    | [ ]      | [ ]    |
| B2  | `Sheet` (`#org-sheet`)                               | Open bottom sheet, Tab through content, dismiss  | Announces dialog/sheet title; focus trapped and restored on close                               | [ ]    | [ ]    | [ ]      | [ ]    |
| B3  | `Menu` / `AccountMenu` (`#mol-menu`, `#org-account`) | Open menu, arrow through items, Escape           | Announces menu/menuitem roles, disabled items, returns focus on close                           | [ ]    | [ ]    | [ ]      | [ ]    |
| B4  | `CommandPalette` (`#org-commands`)                   | Open palette, filter commands, select with Enter | Announces combobox/listbox results count and active command                                     | [ ]    | [ ]    | [ ]      | [ ]    |
| B5  | `Tooltip` / `Popover` (`#mol-popover`)               | Focus trigger, read content, press Escape        | Tooltip read via `aria-describedby`; Popover dismisses cleanly with Escape                      | [ ]    | [ ]    | [ ]      | [ ]    |

### C. Navigation & Landmarks

| #   | Component / Section                   | Flow                                                    | Expected Announcement & Focus                                                         | VO-MAC | VO-IOS | NVDA-WIN | TB-AND |
| --- | ------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------ | ------ | -------- | ------ |
| C1  | `Tabs` (`#mol-tabs`)                  | Tab to tablist, ArrowRight/Left across tabs             | Announces tab role, position (e.g. 2 of 3), `aria-selected`, and linked tabpanel      | [ ]    | [ ]    | [ ]      | [ ]    |
| C2  | `SegmentedControl` (`#mol-segmented`) | Arrow or swipe between options                          | Announces radio/button group label and checked state                                  | [ ]    | [ ]    | [ ]      | [ ]    |
| C3  | `Topbar` / `Sidebar` / `BottomNav`    | Navigate via landmarks rotor / element list             | Distinct `navigation` landmark labels; active item announces `aria-current="page"`    | [ ]    | [ ]    | [ ]      | [ ]    |
| C4  | `AppShell` (`#org-appshell`)          | Toggle sidebar collapse button                          | Announces `aria-expanded` state change and hides collapsed sidebar from reading order | [ ]    | [ ]    | [ ]      | [ ]    |
| C5  | `TreeView` (`#org-treeview`)          | ArrowDown/Up, ArrowRight/Left to expand/collapse, Enter | Announces treeitem level, expanded/collapsed state, and selection                     | [ ]    | [ ]    | [ ]      | [ ]    |

### D. Complex Data & Live Regions

| #   | Component / Section                                   | Flow                                           | Expected Announcement & Focus                                                                   | VO-MAC | VO-IOS | NVDA-WIN | TB-AND |
| --- | ----------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------ | ------ | -------- | ------ |
| D1  | `DataGrid` (`#org-datagrid`)                          | Sort by FPS, filter Equipo, arrow across cells | Announces `grid` role, column headers, `aria-sort="ascending/descending"`, and cell coordinates | [ ]    | [ ]    | [ ]      | [ ]    |
| D2  | `Chart` (`#org-chart`)                                | Read chart summary, switch to data table view  | Announces chart title + summary; table toggle exposes full tabular data to AT                   | [ ]    | [ ]    | [ ]      | [ ]    |
| D3  | `NotificationCenter` (`#org-notifications`)           | Read unread items, activate "Mark all read"    | Unread status is announced without relying on color alone; action updates list cleanly          | [ ]    | [ ]    | [ ]      | [ ]    |
| D4  | `Carousel` (`#org-carousel`)                          | Activate Next/Previous slide buttons           | Announces active slide label and content without stealing focus unexpectedly                    | [ ]    | [ ]    | [ ]      | [ ]    |
| D5  | `Toaster` / `TextSwap` (`#mol-toast`, `#transitions`) | Trigger toast and state swap                   | Live region announces update politely without interrupting active focus                         | [ ]    | [ ]    | [ ]      | [ ]    |
| D6  | `ConsentBanner` / `OnboardingChecklist`               | Navigate actions and toggle checklist tasks    | Accept/Reject buttons have equal prominence; checklist progress updates clearly                 | [ ]    | [ ]    | [ ]      | [ ]    |

## 3. Defects Log

Record any announcement, focus-order, or rotor issues found during testing:

| Defect ID  | Environment | Component | Steps to Reproduce | Severity | Tracking Issue |
| ---------- | ----------- | --------- | ------------------ | -------- | -------------- |
| _None yet_ | —           | —         | —                  | —        | —              |
