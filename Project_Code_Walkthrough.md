# Railyatri Reservation System: Detailed Code Walkthrough

This document provides a line-by-line explanation of the core backend and utility files in the project. This is intended for Software Engineering and Project Management educational purposes.

---

## 1. `server.js` (The Backend Entry Point)
Starts the server, connects to the database, and defines API routes.

| Line | Explanation |
| :--- | :--- |
| **1-3** | Imports **Express** (web framework), **dotenv** (for variables), and **cors** (cross-origin security). |
| **4** | Imports the database connection logic from `config/db.js`. |
| **6** | Loads variables from the `.env` file into `process.env`. |
| **7** | Executes the connection to MongoDB. |
| **9** | Initializes the Express application instance. |
| **11** | Applies CORS middleware to allow the frontend to interact with the API. |
| **12** | Applies JSON middleware so the server can read JSON data sent in requests. |
| **13** | **Static Files:** Tells Express to serve the files inside the `public/` folder as the website's frontend. |
| **15-17** | Mounts the routers for Auth, Trains, and Bookings under the `/api` prefix. |
| **19** | Defines the network port (defaulting to 3000). |
| **21-23** | Starts the server and begins listening for incoming traffic. |

---

## 2. `seed.js` (Development Data Utility)
Used to populate the database with initial dummy data for testing purposes.

| Line | Explanation |
| :--- | :--- |
| **1-3** | Imports Mongoose and the **Train** model (which defines the structure of train data). |
| **7-9** | Connects to the database and logs status. |
| **11** | **Wipe Data:** Deletes all existing train records to prevent duplicates during testing. |
| **15-16** | Predefined arrays of cities and train categories for randomization. |
| **18-41** | A loop that generates 30 random train objects with source, destination, random departure/arrival times, and dynamic pricing logic. |
| **43** | **Bulk Insert:** Saves all 30 generated trains to MongoDB at once. |
| **44-45** | Logs success and shuts down the script. |

---

## 3. `reconcile_data.js` (Data Integrity Script)
A maintenance script to ensure existing data is consistent and complete.

| Line | Explanation |
| :--- | :--- |
| **12** | Retrieves a small subset of trains to use as reference data. |
| **18** | Retrieves all booking records in the system. |
| **22** | Iterates through every booking record. |
| **26** | Assigns an existing Train ID to the booking if it was missing. |
| **29-32** | Checks if the `totalAmount` is 0; if so, it calculates the price based on passenger count and train base price. |
| **38-40** | Validates that the booking status is either "Confirmed" or "Cancelled". |
| **42** | Saves the updated, corrected record back to the database. |

---

## 4. `diag_counts.js` (System Diagnostics)
A simple script to verify database connectivity and record counts.

| Line | Explanation |
| :--- | :--- |
| **7** | Counts total documents in the "Bookings" collection. |
| **8** | Specifically counts bookings that reached "Confirmed" status. |
| **9-11** | Displays the counts and exits. Useful for "Sanity Checks" during deployment. |

---

## 5. `.env` (Environment Configuration)
Stores sensitive credentials and environment-specific settings.

| Line | Explanation |
| :--- | :--- |
| **1-2** | General settings: Server Port and MongoDB Connection String. |
| **3** | **Security:** The secret key used to sign JSON Web Tokens (JWT) for user authentication. |
| **5-6** | **Mail Credentials:** The Gmail account and App Password used by the Email Service. |

---

## 6. `utils/emailService.js` (Automated Communication)
Handles the technical heavy lifting of sending real emails.

| Line | Explanation |
| :--- | :--- |
| **1** | Imports **Nodemailer** (the Node.js email library). |
| **3-10** | Creates a "transporter" object using Gmail as the service provider and your `.env` credentials. |
| **12-17** | Constructs the "Mail Object" (to, from, subject, and text body). |
| **19** | **Send:** Executes the network call to send the email. |
| **23** | Exports the function so it can be called whenever a booking is confirmed. |
