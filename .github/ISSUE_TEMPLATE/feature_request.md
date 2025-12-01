name: Feature request
about: Suggest an idea to improve Copy HTML Table to CSV
labels: enhancement
body:
  - type: input
    id: summary
    attributes:
      label: Summary
      description: What would you like to see?
    validations:
      required: true
  - type: textarea
    id: motivation
    attributes:
      label: Why
      description: What problem does this solve or what workflow does it improve?
    validations:
      required: true
  - type: textarea
    id: proposal
    attributes:
      label: Proposed solution
      description: Describe the UX (menus, popup, options) and any alternatives considered
  - type: textarea
    id: context
    attributes:
      label: Additional context
      description: Examples, similar extensions, links, or screenshots
