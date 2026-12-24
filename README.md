# MediCare | Hospital Management System

SE282 Software Requirement Engineering · Assignment 03 · University of Management and Technology

This interactive HTML, CSS and JavaScript mockup demonstrates the appointment workflow. It uses fictional records for 4–6 January 2027. Use fictional data only.

## Run locally

Open this folder in VS Code. Right-click `index.html` and select **Open with Live Server**. Keep the demo in one browser tab. No npm installation or build step is needed.

## Role walkthrough

1. Administrator can add or edit doctors and nurses and manage clinic appointments.
2. Patient can find doctors and book, reschedule or cancel their own confirmed visits.
3. Receptionist can register patients, manage appointments and check in arrivals.
4. Nurse can mark checked-in patients ready in the assigned queue.
5. Doctor can block or reopen available slots and complete visits on their schedule.

For a connected demonstration, use Hira Ali's existing appointment with Dr. Ahmed Khan on Monday at 09:00. Select **Switch role** between steps. Check in as Receptionist, mark ready as Nurse, complete as Doctor, then view the result as Patient. The sample nurse covers this doctor's Monday queue.

## Files

- `index.html` provides role selection and Reset demo.
- `dashboard.html` shows shortcuts and relevant visits.
- `doctors.html` shows staff management, doctor search or availability.
- `patients.html` shows reception records or the nurse queue.
- `appointments.html` shows visits for the selected role.
- `css/style.css` contains the responsive design.
- `js/script.js` renders role-specific content and handles simulated interactions.

## Scope

Session storage keeps demo changes across page loads in this tab. Choose **Switch role → Reset demo** to restore the starting data. The role selector is a simulation. There is no real authentication, server-side authorization, shared database, payment processing or notification delivery. This is the Part A prototype. Part B database integration is outside this version.
