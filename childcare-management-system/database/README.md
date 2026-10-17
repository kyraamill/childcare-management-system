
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
1. Create new schema, example name **"childcare-management-system-V2"**
2. Export table structure information to file named **schema.sql**
3. Export data information to file named **seed.sql**
4. Delete previous schema and seed files, replace with new ones
