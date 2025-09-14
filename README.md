# CS50 Web Programming with Python and JavaScript
## Project 3: Mail

### Description
This is my implementation of **Project 3: Mail** for HarvardX CS50’s Web Programming course.  
It is a single-page email client built with **JavaScript, HTML, CSS, and Django** that communicates with a provided email API.

### Features (Required by Spec)
- **Send Mail**  
  Users can compose new emails, specify recipients, subject, and body, and send the message via `POST /emails`.

- **Mailbox Views**  
  Users can view Inbox, Sent, and Archived mailboxes via `GET /emails/<mailbox>`.

- **View Email**  
  Clicking an email shows the full message, including sender, recipients, subject, timestamp, and body.

- **Archive and Unarchive**  
  Users can archive or unarchive received emails. This updates email status via `PUT /emails/<id>`.

- **Reply**  
  Users can reply to an email, with recipients, subject, and body pre-filled.

### Extra Features (Enhancements)
- **Responsive Sidebar Navigation**  
  Added a sidebar with menu items (Inbox, Sent, Archive, Compose) and a toggle button (`fa-bars`) for medium and small screens.
- **Responsive Design**  
  Sidebar collapses on small/medium devices and main content adjusts.

### Technologies Used
- Django (backend, API)
- JavaScript (frontend, single-page interactions)
- HTML5 & CSS3 (UI design)
- Font Awesome (icons)
- Bootstrap-inspired responsive styles (custom)

### How to Run
1. Clone the project into your CS50 IDE or local environment.  
2. Run migrations:
   ```bash
   python manage.py makemigrations mail
   python manage.py migrate
3. Start the server:
    python manage.py runserver
4. Visit http://127.0.0.1:8000/ in your browser.

### Video demo 
    <https://youtu.be/YG7PDCJ864k>