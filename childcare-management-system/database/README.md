
# Local Database Instructions

## File Information:
**schema.sql** - contains table structure information

**seed.sql** - contains data information (populates tables with rows)
## MYSQL Workbench Initial Installation:
1. Enter MYSQL connection
2. Create a new schema, example name: **"childcare-management-system"**
3. Open **schema.sql** using the "Open a SQL script file in a new query tab" button located in the top left of the menu
4. add *USE childcare-management-system;* to top of the query file
5. Run query file w/ lightning bolt button
6. Verify tables were added by refreshing the navigator section
7. Open **seed.sql** using the "Open a SQL script file in a new query tab
8. add *USE childcare-management-system;* to top of the query file
9. Run query file w/ lightning bolt button
10. Verify data was populated to tables by selecting rows

## MYSQL UPDATES
1. Update database via MySQLWorkbench
2. Run in terminal to update seed.sql and schema.sql files:
`npm run db:export`
3. Push to repo to keep changes consistent between users