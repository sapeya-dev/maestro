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

## 4. Per-component Script (names, roles, states, live regions)

One row per component folder. Open the listed Storybook title (all stories, including state variants) and check four things with each screen reader:

1. **Name**: the accessible name is announced and matches the visible label.
2. **Role**: the announced role matches the APG pattern (button, checkbox, tab, dialog, grid, tree...).
3. **States**: disabled, invalid, selected, expanded, checked, pressed and busy are announced, and never by colour alone.
4. **Live regions**: status, error and progress updates are announced without moving focus.

Mark each cell `P` (pass), `F` (fail, add a row to the Defects Log) or `N/A`.

### Atoms (D1)

| Component           | Storybook              | Checks                   | VO-MAC | VO-IOS | NVDA-WIN | TB-AND | Notes |
| ------------------- | ---------------------- | ------------------------ | ------ | ------ | -------- | ------ | ----- |
| Button, HoldTrash   | `Atoms/Button`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Input               | `Atoms/Input`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Textarea            | `Atoms/Textarea`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Select              | `Atoms/Select`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Checkbox            | `Atoms/Checkbox`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Radio               | `Atoms/RadioGroup`     | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Switch              | `Atoms/Switch`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| RangeSlider, Slider | `Atoms/RangeSlider`    | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Label               | `Atoms/Label`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| FieldMessage        | `Atoms/FieldMessage`   | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Badge               | `Atoms/Badge`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Chip                | `Atoms/Chip`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Avatar, AvatarGroup | `Atoms/Avatar`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| StatusDot           | `Atoms/StatusDot`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Spinner             | `Atoms/Spinner`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Progress            | `Atoms/Progress`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Skeleton            | `Atoms/Skeleton`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Divider             | `Atoms/Divider`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Kbd                 | `Atoms/Kbd`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Tooltip             | `Atoms/Tooltip`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Link                | `Atoms/Link`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Icon                | `Atoms/Icon`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Surface             | `Atoms/Surface`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Text                | `Atoms/Text`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| IconButton          | `Atoms/IconButton`     | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ScrollMeter         | `Atoms/ScrollMeter`    | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| AnimatedNumber      | `Atoms/AnimatedNumber` | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| TextSwap            | `Atoms/TextSwap`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| TextReveal          | `Atoms/TextReveal`     | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| PasswordInput       | `Atoms/PasswordInput`  | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| NumberInput         | `Atoms/NumberInput`    | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ScrollArea          | `Atoms/ScrollArea`     | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |

### Molecules (D2)

| Component                 | Storybook                    | Checks                   | VO-MAC | VO-IOS | NVDA-WIN | TB-AND | Notes |
| ------------------------- | ---------------------------- | ------------------------ | ------ | ------ | -------- | ------ | ----- |
| Field                     | `Molecules/Field`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Tabs                      | `Molecules/Tabs`             | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| SegmentedControl          | `Molecules/SegmentedControl` | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Toast                     | `Molecules/Toaster`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Menu                      | `Molecules/Menu`             | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Popover                   | `Molecules/Popover`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Card, CardStack           | `Molecules/Card`             | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Accordion                 | `Molecules/Accordion`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| LoadMore, Pagination      | `Molecules/Pagination`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| SearchField               | `Molecules/SearchField`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| NotchControls, NotchPanel | `Molecules/NotchPanel`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| AccountMenu               | `Molecules/AccountMenu`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| GooeyActions              | `Molecules/GooeyActions`     | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| GooeyMorph                | `Molecules/GooeyMorph`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| GooeySearch               | `Molecules/GooeySearch`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ViewStack                 | `Molecules/ViewStack`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| AutoHeight                | `Molecules/AutoHeight`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ImageZoom                 | `Molecules/ImageZoom`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| DropZone                  | `Molecules/DropZone`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Breadcrumbs               | `Molecules/Breadcrumbs`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Alert                     | `Molecules/Alert`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Stepper                   | `Molecules/Stepper`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| DatePicker                | `Molecules/DatePicker`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| FileUpload                | `Molecules/FileUpload`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| OtpInput                  | `Molecules/OtpInput`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Combobox                  | `Molecules/Combobox`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| TagInput                  | `Molecules/TagInput`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Rating                    | `Molecules/Rating`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| BulkBar                   | `Molecules/BulkBar`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |

### Organisms (D3)

| Component              | Storybook                       | Checks                   | VO-MAC | VO-IOS | NVDA-WIN | TB-AND | Notes |
| ---------------------- | ------------------------------- | ------------------------ | ------ | ------ | -------- | ------ | ----- |
| Dialog                 | `Organisms/Dialog`              | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Topbar                 | `Organisms/Topbar`              | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Sidebar                | `Organisms/Sidebar`             | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| EmptyState             | `Organisms/EmptyState`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Calendar               | `Organisms/Calendar`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Toolbar                | `Organisms/Toolbar`             | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Sheet                  | `Organisms/Sheet`               | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| StateBoundary, presets | `Organisms/StateBoundary`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Table                  | `Organisms/Table`               | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| CommandPalette         | `Organisms/CommandPalette`      | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| BottomNav              | `Organisms/BottomNav`           | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| DangerZone             | `Organisms/DangerZone`          | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Form                   | `Organisms/Form`                | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ReorderList            | `Organisms/ReorderList`         | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| List                   | `Organisms/List`                | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Carousel               | `Organisms/Carousel`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| TreeView               | `Organisms/TreeView`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| NotificationCenter     | `Organisms/NotificationCenter`  | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| SettingsPage           | `Organisms/SettingsPage`        | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| AppShell               | `Organisms/AppShell`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| ConsentBanner          | `Organisms/ConsentBanner`       | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Onboarding             | `Organisms/OnboardingChecklist` | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Gestures               | `Organisms/SwipeRow`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| Chart                  | `Organisms/Chart`               | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
| DataGrid               | `Organisms/DataGrid`            | name, role, states, live | [ ]    | [ ]    | [ ]      | [ ]    |       |
