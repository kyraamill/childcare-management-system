# Childcare Management System
React Web Application (working on backend integration to frontend)
## Installation Instructions
`npm install`

make sure to cd to the project root (not the repo) before running:
`java -cp "out;lib/*" childmanagement.ApiServer`
`npm run dev`

## Database Connection
Connect the database by creating your own db.properties file following db.properties.example

test connection in terminal with:
`java -cp "out;lib/*" childmanagement.ChildManagementMain`

Please review new details in /database/README.md for how to update database

## 2 Factor Athentication Connection
Create a mail.properties file following mail.properties.example

## Login Examples
**Admin Logins**

Username: Admin12 | Password: Admin1234

**Staff Logins**

Username: Staff12 | Password: Staff1234

Username: JohnD03 | Password: Staff1234

**Caretaker Logins**

Username: JaneD03 | Password: Care1234
