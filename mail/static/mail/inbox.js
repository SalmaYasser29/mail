document.addEventListener('DOMContentLoaded', function () {
  // Elements
  const toggleBtns = document.querySelectorAll('.sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const menuItems = document.querySelectorAll('.sidebar-menu li[data-mailbox]');
  const composeBtn = document.getElementById('compose-btn');
  const composeForm = document.getElementById('compose-form');

  // Sidebar toggle
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar-active');
    });
  });

  // Sidebar menu handling (Inbox, Sent, Archive)
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      setActiveMenu(item);
      load_mailbox(item.dataset.mailbox);

      // Close sidebar automatically on mobile
      if (window.innerWidth <= 992) {
        sidebar.classList.remove('sidebar-active');
      }
    });
  });

  // Compose button
  if (composeBtn) {
    composeBtn.addEventListener('click', () => {
      setActiveMenu(composeBtn);
      compose_email();

      if (window.innerWidth <= 992) {
        sidebar.classList.remove('sidebar-active');
      }
    });
  }

  // Submit compose form
  if (composeForm) {
    composeForm.addEventListener('submit', send_email);
  }

  // Load inbox by default once
  load_mailbox('inbox');
});


// Set active menu item
function setActiveMenu(activeItem) {
  document.querySelectorAll('.sidebar-menu li').forEach(i => i.classList.remove('active'));
  activeItem.classList.add('active');
}

// Show compose view and hide others
function compose_email() {
  show_view('compose-view');
  clear_compose_form();
}

// Show specific view
function show_view(view_id) {
  const views = ['emails-view', 'compose-view', 'email-detail-view'];
  views.forEach(v => {
    const el = document.getElementById(v);
    if (el) el.style.display = (v === view_id) ? 'block' : 'none';
  });
}

// Clear compose form inputs
function clear_compose_form() {
  const form = document.getElementById('compose-form');
  if (form) {
    form.recipients.value = '';
    form.subject.value = '';
    form.body.value = '';
  }
}

// Send email via POST
function send_email(event) {
  event.preventDefault();

  const recipients = document.querySelector('#compose-form [name=recipients]').value;
  const subject = document.querySelector('#compose-form [name=subject]').value;
  const body = document.querySelector('#compose-form [name=body]').value;

  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({ recipients, subject, body })
  })
    .then(response => response.json())
    .then(result => {
      if (result.error) alert(result.error);
      else {
        load_mailbox('sent');
        // activate Sent in sidebar
        const sentItem = document.querySelector('.sidebar-menu li[data-mailbox="sent"]');
        if (sentItem) setActiveMenu(sentItem);
      }
    });
}

// Load a mailbox
function load_mailbox(mailbox) {
  show_view('emails-view');

  const emailsView = document.getElementById('emails-view');
  if (!emailsView) return;

  emailsView.innerHTML = `<h3>${capitalize(mailbox)}</h3>`;

  fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(emails => {
      if (emails.length === 0) {
        emailsView.innerHTML += '<p>No emails to show.</p>';
      } else {
        emails.forEach(email => {
          const emailDiv = document.createElement('div');
          emailDiv.className = 'email-card ' + (email.read ? 'read' : 'unread');
          emailDiv.innerHTML = `
            <div><strong>${email.sender}</strong> - ${email.subject}</div>
            <div>${email.timestamp}</div>
          `;
          emailDiv.addEventListener('click', () => view_email(email.id, mailbox));
          emailsView.appendChild(emailDiv);
        });
      }
    });

  // update active state
  const activeItem = document.querySelector(`.sidebar-menu li[data-mailbox="${mailbox}"]`);
  if (activeItem) setActiveMenu(activeItem);
}

// View a single email
function view_email(email_id, mailbox) {
  show_view('email-detail-view');

  const headerDiv = document.getElementById('email-header');
  const bodyDiv = document.getElementById('email-body');
  const actionsDiv = document.getElementById('email-actions');

  fetch(`/emails/${email_id}`)
    .then(response => response.json())
    .then(email => {
      if (!headerDiv || !bodyDiv || !actionsDiv) return;

      headerDiv.innerHTML = `
        <p><strong>From:</strong> ${email.sender}</p>
        <p><strong>To:</strong> ${email.recipients.join(', ')}</p>
        <p><strong>Subject:</strong> ${email.subject}</p>
        <p><strong>Timestamp:</strong> ${email.timestamp}</p>
      `;
      bodyDiv.innerHTML = `<p>${email.body.replace(/\n/g, '<br>')}</p>`;

      // Actions
      actionsDiv.innerHTML = '';

      if (mailbox !== 'sent') {
        const archiveBtn = document.createElement('button');
        archiveBtn.className = 'btn-action archive-btn';
        archiveBtn.innerHTML = `<i class="fa fa-box-archive"></i> ${email.archived ? 'Unarchive' : 'Archive'}`;
        archiveBtn.addEventListener('click', () => {
          fetch(`/emails/${email_id}`, {
            method: 'PUT',
            body: JSON.stringify({ archived: !email.archived })
          }).then(() => load_mailbox('inbox'));
        });
        actionsDiv.appendChild(archiveBtn);
      }

      const replyBtn = document.createElement('button');
      replyBtn.className = 'btn-action reply-btn';
      replyBtn.innerHTML = `<i class="fa fa-reply"></i> Reply`;
      replyBtn.addEventListener('click', () => {
        setActiveMenu(document.getElementById('compose-btn'));
        compose_email();
        document.querySelector('#compose-form [name=recipients]').value = email.sender;
        document.querySelector('#compose-form [name=subject]').value =
          email.subject.startsWith('Re:') ? email.subject : 'Re: ' + email.subject;
        document.querySelector('#compose-form [name=body]').value =
          `\n\nOn ${email.timestamp} ${email.sender} wrote:\n${email.body}`;
      });
      actionsDiv.appendChild(replyBtn);

      // Mark as read
      if (!email.read) {
        fetch(`/emails/${email_id}`, {
          method: 'PUT',
          body: JSON.stringify({ read: true })
        });
      }
    });
}

// Helper to capitalize
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
