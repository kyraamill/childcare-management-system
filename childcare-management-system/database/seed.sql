-- ============================================================
-- Child Care Management System - seed.sql (Assignment 5)
-- Run AFTER schema.sql. schema.sql recreates empty tables, so
-- re-run schema.sql first if you want to run this file again.
-- Rows are inserted in foreign-key order.
-- ============================================================

USE childcare_test;

-- ------------------------------------------------------------
-- Logins (Admin12 is the admin; no record table needed for it)
-- ------------------------------------------------------------
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`) VALUES
('Admin12', 'Admin@gmail.com',      'Admin1234'),
('JaneD03', 'Jane.Doe@gmail.com',   'Care1234'),
('JohnD03', 'John.Doe@yahoo.com',   'Staff1234'),
('Staff12', 'Staff@gmail.com',      'Staff1234'),
('MarkP01', 'Mark.Perez@gmail.com', 'Care5678'),
('SaraK09', 'Sara.Kim@gmail.com',   'Staff5678');

-- ------------------------------------------------------------
-- Staff
-- ------------------------------------------------------------
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES
('John',  'Doe',    'John.Doe@yahoo.com',  '3451237890', 'JohnD03', 'Active'),
('Staff', 'Member', 'Staff@gmail.com',     '4456345690', 'Staff12', 'Active'),
('Sara',  'Kim',    'Sara.Kim@gmail.com',  '2145550188', 'SaraK09', 'Active');

-- ------------------------------------------------------------
-- Primary caretakers
-- ------------------------------------------------------------
INSERT INTO `primarycaretakerrecord`
(`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES
('Jane', 'Doe',   'Jane.Doe@gmail.com',   '3334546980', '2520 PRESERVE TRL', NULL,    'CEDAR PARK', 'TX', '78613', 'JaneD03', 'Active'),
('Mark', 'Perez', 'Mark.Perez@gmail.com', '5125550142', '118 Oak Meadow Dr', 'Apt 4', 'AUSTIN',     'TX', '78701', 'MarkP01', 'Active');

-- ------------------------------------------------------------
-- Secondary caretakers
-- ------------------------------------------------------------
INSERT INTO `secondarycaretakerrecord`
(`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES
('Alice',  'Smith', 'Alice.Smith2@gmail.com', '3482248918', '45 Applewood Ct',  'Apt 225', 'Dallas', 'TX', '75201', 'Active'),
('Robert', 'Perez', 'Robert.Perez@gmail.com', '5125550177', '900 Lamar Blvd',   NULL,      'AUSTIN', 'TX', '78703', 'Active');

-- ------------------------------------------------------------
-- Children
-- ------------------------------------------------------------
INSERT INTO `childrecords`
(`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `MedicationInfo`, `Group`, `ArchivedStatus`) VALUES
('Emma',  'Doe',   '2021-03-14', 'Jane', 'Doe',   NULL,                         'Sunflowers', 'Active'),
('Noah',  'Doe',   '2022-07-02', 'Jane', 'Doe',   'Asthma inhaler as needed',   'Sunflowers', 'Active'),
('Lucas', 'Perez', '2020-11-23', 'Mark', 'Perez', NULL,                         'Bluebirds',  'Active');

-- ------------------------------------------------------------
-- Child <-> secondary caretaker links
-- ------------------------------------------------------------
INSERT INTO `childtosecondarycaretaker`
(`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES
('Emma',  'Doe',   'Alice',  'Smith'),
('Noah',  'Doe',   'Alice',  'Smith'),
('Lucas', 'Perez', 'Robert', 'Perez');

-- ------------------------------------------------------------
-- Attendance (AttendanceID is auto-generated)
-- Lucas has no pick-up yet, so you can demo the pick-up UPDATE on him.
-- ------------------------------------------------------------
INSERT INTO `attendancerecord`
(`ChildFirstName`, `ChildLastName`, `DropOffTime`, `PickUpTime`, `Status`,
 `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`,
 `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`, `StaffUsername`) VALUES
('Emma',  'Doe',   '2026-10-19 08:05:00', '2026-10-19 17:10:00', 'Picked Up', 'Jane', 'Doe',   NULL,    NULL,    'Staff12'),
('Noah',  'Doe',   '2026-10-19 08:10:00', '2026-10-19 16:45:00', 'Picked Up', NULL,   NULL,    'Alice', 'Smith', 'JohnD03'),
('Emma',  'Doe',   '2026-10-20 08:00:00', NULL,                  'Present',   'Jane', 'Doe',   NULL,    NULL,    'Staff12'),
('Lucas', 'Perez', '2026-10-20 08:30:00', NULL,                  'Present',   'Mark', 'Perez', NULL,    NULL,    'JohnD03');

-- ------------------------------------------------------------
-- Payments (PaymentID is auto-generated)
-- One Paid, one Partial, one Pending, so every state is visible.
-- ------------------------------------------------------------
INSERT INTO `paymentrecords`
(`ChildFirstName`, `ChildLastName`, `AmountDue`, `AmountPaid`, `Status`, `RecordedAt`, `PaidAt`) VALUES
('Emma',  'Doe',   250.00, 250.00, 'Paid',    '2026-10-01 09:00:00', '2026-10-03 12:30:00'),
('Noah',  'Doe',   250.00, 100.00, 'Partial', '2026-10-01 09:00:00', '2026-10-05 10:15:00'),
('Lucas', 'Perez', 275.00,   0.00, 'Pending', '2026-10-01 09:00:00', NULL);

-- ------------------------------------------------------------
-- Pending user requests (parents of the queue tables below)
-- Priya and David want accounts; Sara Kim has a removal request.
-- ------------------------------------------------------------
INSERT INTO `userrequests`
(`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `AccountType`, `RemovalReason`) VALUES
('Priya', 'Nair',  'Priya.Nair@gmail.com',  '4695550133', '77 Willow Creek Ln', NULL, 'PLANO',  'TX', '75024', 'Caretaker', NULL),
('David', 'Lopez', 'David.Lopez@gmail.com', '9725550166', NULL,                 NULL, NULL,     NULL, NULL,    'Staff',     NULL),
('Sara',  'Kim',   'Sara.Kim@gmail.com',    '2145550188', NULL,                 NULL, NULL,     NULL, NULL,    'Staff',     'Resigned from position');

INSERT INTO `adduserrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES
('Priya', 'Nair',  '2026-10-18 10:00:00.000000'),
('David', 'Lopez', '2026-10-18 10:05:00.000000');

INSERT INTO `removeuserrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES
('Sara', 'Kim', '2026-10-19 09:30:00.000000');

-- ------------------------------------------------------------
-- Pending child requests
-- Mia Perez = request to add; Noah Doe = request to remove.
-- ------------------------------------------------------------
INSERT INTO `childrequests`
(`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `MedicationInfo`, `Group`, `RemovalReason`) VALUES
('Mia',  'Perez', '2023-01-09', 'Mark', 'Perez', NULL,                       'Ladybugs',   NULL),
('Noah', 'Doe',   '2022-07-02', 'Jane', 'Doe',   'Asthma inhaler as needed', 'Sunflowers', 'Family relocating');

INSERT INTO `addchildrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES
('Mia', 'Perez', '2026-10-18 11:00:00.000000');

INSERT INTO `removechildrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES
('Noah', 'Doe', '2026-10-19 14:00:00.000000');