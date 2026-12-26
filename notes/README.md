# Shared Notes Library

This folder contains study files displayed in the public Aluminium 13 app.

## How the administrator adds a note

1. Upload the PDF or image into this `notes/` folder using the repository owner's GitHub account.
2. Open `notes.json` in the repository and add one object to the JSON array.
3. Commit the changes. The public app will show the new material after refresh.

Example entry:

```json
[
  {
    "title": "Chapter 1 - Chemical Kinetics",
    "category": "lecture",
    "subject": "Physical Chemistry",
    "teacher": "Course Teacher",
    "file": "notes/chemical-kinetics.pdf"
  }
]
```

Allowed categories: `hand`, `book`, `lecture`, `other`.

Only repository collaborators with write permission can publish changes. Public visitors can read the app and shared files but cannot update the official repository through the app.

Do not put passwords, access tokens, or private student information in this repository.
