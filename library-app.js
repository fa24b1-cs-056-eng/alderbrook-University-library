(function () {
  'use strict';

  var rootUrl = new URL('./', document.currentScript.src);
  var keys = {
    users: 'alderbrook.library.users',
    books: 'alderbrook.library.books',
    loans: 'alderbrook.library.loans',
    holds: 'alderbrook.library.holds',
    session: 'alderbrook.library.session'
  };
  var seedBooks = [
    { id: 'algorithms', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen et al.', category: 'Computer Science', year: '2022', total: 3, available: 3, image: 1 },
    { id: 'pattern-language', title: 'A Pattern Language', author: 'Christopher Alexander', category: 'Engineering', year: '1977', total: 1, available: 0, image: 2 },
    { id: 'silk-roads', title: 'The Silk Roads', author: 'Peter Frankopan', category: 'History', year: '2016', total: 2, available: 2, image: 3 },
    { id: 'molecular-biology', title: 'Molecular Biology of the Cell', author: 'Bruce Alberts, Rebecca Heald', category: 'Science', year: '2022', total: 4, available: 4, image: 4 },
    { id: 'poor-economics', title: 'Poor Economics', author: 'Abhijit V. Banerjee', category: 'Economics', year: '2019', total: 3, available: 3, image: 5 },
    { id: 'modernist-criticism', title: 'Modernist Literary Criticism', author: 'Clara Beaumont', category: 'Literature', year: '2024', total: 2, available: 2, image: 6 },
    { id: 'architectural-drafting', title: 'Architectural Drafting & Spatial Form', author: 'Elena Rostova', category: 'Engineering', year: 'Not listed', total: 2, available: 2, image: 2, coverPath: 'student_dashboard/images/image_2.png' },
    { id: 'macroeconomic-policy', title: 'Macroeconomic Policy & Global Markets', author: 'Marcus Vance', category: 'Economics', year: 'Not listed', total: 2, available: 1, image: 3, coverPath: 'student_dashboard/images/image_3.png' },
    { id: 'molecular-cell-biology', title: 'Molecular Cell Biology', author: 'Harvey Lodish', category: 'Science', year: 'Not listed', total: 3, available: 3, image: 4, coverPath: 'student_dashboard/images/image_4.png' },
    { id: 'modern-europe', title: 'A History of Modern Europe', author: 'John Merriman', category: 'History', year: 'Not listed', total: 2, available: 2, image: 5, coverPath: 'student_dashboard/images/image_5.png' },
    { id: 'contemporary-literary-theory', title: 'Contemporary Literary Theory', author: 'Claire Bennett', category: 'Literature', year: 'Not listed', total: 1, available: 1, image: 6, coverPath: 'student_dashboard/images/image_6.png' },
    { id: 'distributed-systems', title: 'Distributed Systems: Principles & Paradigms', author: 'Andrew S. Tanenbaum', category: 'Computer Science', year: 'Not listed', total: 1, available: 0, image: 2, coverPath: 'reservations/images/image_2.png' }
  ];

  function read(key, fallback) {
    var value = localStorage.getItem(key);
    if (value === null) return fallback;
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error('Unable to read Alderbrook Library data for ' + key + '.', error);
      throw new Error('Saved library data is damaged. Clear this website’s Alderbrook Library data and reload.');
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Unable to save Alderbrook Library data for ' + key + '.', error);
      throw new Error('Your browser could not save this change. Check that site storage is enabled and available.');
    }
  }

  function users() { return read(keys.users, []); }
  function books() { return read(keys.books, seedBooks); }
  function loans() { return read(keys.loans, []); }
  function holds() { return read(keys.holds, []); }

  try {
    if (localStorage.getItem(keys.books) === null) write(keys.books, seedBooks);
    if (localStorage.getItem(keys.users) === null) write(keys.users, []);
    if (localStorage.getItem(keys.loans) === null) write(keys.loans, []);
    if (localStorage.getItem(keys.holds) === null) write(keys.holds, []);
    var savedBooks = books();
    var savedIds = savedBooks.map(function (book) { return book.id; });
    var newlySeeded = seedBooks.filter(function (book) { return savedIds.indexOf(book.id) === -1; });
    if (newlySeeded.length) write(keys.books, savedBooks.concat(newlySeeded));
  } catch (error) {
    console.error('Alderbrook Library storage initialization failed.', error);
    notice(error.message || 'Browser storage is required to use the library portal.', 'error');
    return;
  }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function notice(message, kind) {
    var existing = document.getElementById('library-app-notice');
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'library-app-notice';
      existing.setAttribute('role', kind === 'error' ? 'alert' : 'status');
      existing.className = 'mx-auto my-4 max-w-7xl px-4 py-3 rounded border border-secondary bg-primary-container text-primary font-body text-body-md';
      var main = document.querySelector('main');
      if (main) main.insertBefore(existing, main.firstChild);
      else document.body.insertBefore(existing, document.body.firstChild);
    }
    existing.textContent = message;
    existing.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }

  function currentSession() {
    var remembered = read(keys.session, null);
    if (remembered) return remembered;
    var temporary = sessionStorage.getItem(keys.session + '.temporary');
    if (!temporary) return null;
    try {
      return JSON.parse(temporary);
    } catch (error) {
      console.error('Unable to read the temporary Alderbrook Library session.', error);
      throw new Error('Your sign-in session is damaged. Sign in again.');
    }
  }

  function setSession(user, remember) {
    var session = { userId: user.id, role: user.role, name: user.fullName, email: user.email };
    localStorage.removeItem(keys.session);
    sessionStorage.removeItem(keys.session + '.temporary');
    if (remember) write(keys.session, session);
    else sessionStorage.setItem(keys.session + '.temporary', JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(keys.session);
    sessionStorage.removeItem(keys.session + '.temporary');
  }

  function currentUser() {
    var session = currentSession();
    return session ? users().find(function (user) { return user.id === session.userId && user.active !== false; }) : null;
  }

  function pageName() {
    var parts = decodeURIComponent(location.pathname).split('/').filter(Boolean);
    return (parts.length > 1 ? parts[parts.length - 2] : '').toLowerCase();
  }

  var page = pageName();
  var routes = {
    home_landing_page: 'home_landing_page/code.html',
    user_registration: 'user_registration/code.html',
    user_login_page: 'user_login_page/code.html',
    student_dashboard: 'student_dashboard/code.html',
    book_catalogue: 'book_catalogue/code.html',
    book_details: 'book_details/code.html',
    reservations: 'reservations/code.html',
    my_borrowed_books: 'my_borrowed_books/code.html',
    admin_dashboard: 'admin_dashboard/code.html',
    about_contact: 'about_contact/code.html'
  };

  function routeUrl(pageKey, params) {
    var url = new URL(routes[pageKey], rootUrl);
    if (params) Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') url.searchParams.set(key, params[key]);
    });
    return url.href;
  }

  function routeForHref(href) {
    var path = decodeURIComponent(href).toLowerCase();
    if (/home-landing|homelanding\.html/.test(path)) return 'home_landing_page';
    if (/book-catalogue|bookcatalogue\.html/.test(path)) return 'book_catalogue';
    if (/about-contact|aboutcontact\.html/.test(path)) return 'about_contact';
    if (/user-login|userlogin\.html/.test(path)) return 'user_login_page';
    if (/user-register|userregister\.html/.test(path)) return 'user_registration';
    if (/user-dashboard|userdashboard\.html/.test(path)) return 'student_dashboard';
    if (/my-borrowed-books|myborrowedbooks\.html/.test(path)) return 'my_borrowed_books';
    if (/admin-dashboard|admindashboard\.html/.test(path)) return 'admin_dashboard';
    if (/book-details|bookdetails\.html/.test(path)) return 'book_details';
    if (/reservations|reservations\.html/.test(path)) return 'reservations';
    return null;
  }

  function bookForTitle(title) {
    var clean = String(title || '').trim().toLowerCase();
    return books().find(function (book) {
      return book.title.toLowerCase() === clean || clean.indexOf(book.title.toLowerCase()) === 0;
    });
  }

  function bookInText(text) {
    var clean = String(text || '').toLowerCase();
    return books().find(function (book) { return clean.indexOf(book.title.toLowerCase()) !== -1; });
  }

  function wireLinks() {
    document.querySelectorAll('a[href]').forEach(function (anchor) {
      var raw = anchor.getAttribute('href');
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|https?:|javascript:)/i.test(raw)) return;
      var resolved = new URL(raw, location.href);
      var target = routeForHref(resolved.pathname);
      if (!target && /^(UserDashboard|MyBorrowedBooks|AdminDashboard|Reservations|BookDetails)\.html$/i.test(raw)) {
        target = page;
      }
      if (!target || !routes[target]) return;

      var book = target === 'book_details' ? bookInText(anchor.closest('article') && anchor.closest('article').textContent) : null;
      var params = {};
      resolved.searchParams.forEach(function (value, key) { params[key] = value; });
      if (book) params.book = book.id;
      var destination = new URL(routeUrl(target, params));
      destination.hash = resolved.hash;
      anchor.href = destination.href;

      if (anchor.closest('nav') && anchor.textContent.trim().toLowerCase() === 'categories') {
        anchor.href = routeUrl('home_landing_page') + '#categories';
      }
      if (/sign out|log out/i.test(anchor.textContent) || anchor.querySelector('[aria-hidden="true"]') && anchor.querySelector('[aria-hidden="true"]').textContent.trim() === 'logout') {
        anchor.addEventListener('click', function (event) {
          event.preventDefault();
          clearSession();
          location.href = routeUrl('home_landing_page');
        });
      }
    });
  }

  function redirectToLogin(next, bookId) {
    location.replace(routeUrl('user_login_page', { next: next, book: bookId }));
  }

  function protectPage() {
    if (page === 'student_dashboard' || page === 'my_borrowed_books') {
      var student = currentUser();
      if (!student || student.role !== 'student') {
        redirectToLogin(page);
        return false;
      }
    }
    if (page === 'reservations' && !currentUser()) {
      redirectToLogin(page);
      return false;
    }
    if (page === 'admin_dashboard' && (!currentUser() || currentUser().role !== 'admin')) {
      if (!users().some(function (user) { return user.role === 'admin'; })) {
        bootstrapAdministrator();
        return false;
      }
      redirectToLogin(page);
      return false;
    }
    return true;
  }

  function passwordHash(password, salt) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('Secure password storage is unavailable. Open this site through localhost or a secure browser context.'));
    var encoder = new TextEncoder();
    var saltBytes = salt ? Uint8Array.from(atob(salt), function (char) { return char.charCodeAt(0); }) : window.crypto.getRandomValues(new Uint8Array(16));
    return window.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']).then(function (key) {
      return window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: 120000, hash: 'SHA-256' }, key, 256);
    }).then(function (bits) {
      var bytes = new Uint8Array(bits);
      var binary = '';
      bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
      var saltBinary = '';
      saltBytes.forEach(function (byte) { saltBinary += String.fromCharCode(byte); });
      return { salt: btoa(saltBinary), hash: btoa(binary) };
    });
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function showFormError(alertId, textId, message) {
    var box = document.getElementById(alertId);
    var text = document.getElementById(textId);
    if (box && text) {
      box.className = 'mb-6 p-3.5 rounded border border-error bg-error-container text-on-error-container flex items-start gap-2.5';
      var icon = box.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'error';
      box.hidden = false;
      text.textContent = message;
      var info = document.getElementById('login-info');
      if (info) info.hidden = true;
    } else notice(message, 'error');
  }

  function bindRegistration() {
    var form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = document.getElementById('full-name').value.trim();
      var studentId = document.getElementById('student-id').value.trim();
      var email = document.getElementById('email').value.trim().toLowerCase();
      var department = document.getElementById('department').value;
      var password = document.getElementById('reg-password').value;
      if (!name || !studentId || !department || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError('register-alert', 'register-alert-text', 'Enter your name, student ID, department, and a valid email address.');
        return;
      }
      if (password.length < 8 || password !== document.getElementById('confirm-password').value) {
        showFormError('register-alert', 'register-alert-text', password.length < 8 ? 'Password must be at least 8 characters long.' : 'Passwords do not match.');
        return;
      }
      if (!document.getElementById('terms').checked) {
        showFormError('register-alert', 'register-alert-text', 'Please accept the library borrowing policy before creating your account.');
        return;
      }
      var savedUsers = users();
      if (savedUsers.some(function (user) { return user.email === email || user.studentId.toLowerCase() === studentId.toLowerCase(); })) {
        showFormError('register-alert', 'register-alert-text', 'An account already exists for that email address or student ID. Please sign in instead.');
        return;
      }
      passwordHash(password).then(function (credentials) {
        var user = { id: makeId('student'), fullName: name, studentId: studentId, email: email, department: department, role: 'student', active: true, salt: credentials.salt, passwordHash: credentials.hash };
        savedUsers.push(user);
        write(keys.users, savedUsers);
        setSession(user, true);
        location.href = routeUrl('student_dashboard');
      }).catch(function (error) {
        console.error('Unable to create the Alderbrook Library account.', error);
        showFormError('register-alert', 'register-alert-text', error.message || 'Account creation failed. Please try again.');
      });
    });
  }

  function bindLogin() {
    var form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var identifier = document.getElementById('identifier').value.trim().toLowerCase();
      var password = document.getElementById('password').value;
      if (!identifier || !password) {
        showFormError('login-alert', 'login-alert-text', 'Enter your university email or student ID and password.');
        return;
      }
      var user = users().find(function (record) {
        return record.active !== false && (record.email.toLowerCase() === identifier || record.studentId.toLowerCase() === identifier);
      });
      if (!user) {
        showFormError('login-alert', 'login-alert-text', 'No active account matches those details. Check your information or create an account.');
        return;
      }
      passwordHash(password, user.salt).then(function (credentials) {
        if (credentials.hash !== user.passwordHash) {
          showFormError('login-alert', 'login-alert-text', 'The password is incorrect.');
          return;
        }
        setSession(user, document.getElementById('remember-me').checked);
        var next = new URLSearchParams(location.search).get('next');
        var destination = user.role === 'admin' ? 'admin_dashboard' :
          (next === 'my_borrowed_books' ? 'my_borrowed_books' :
            next === 'reservations' ? 'reservations' :
              next === 'book_details' ? 'book_details' : 'student_dashboard');
        var selectedBook = new URLSearchParams(location.search).get('book');
        location.href = routeUrl(destination, destination === 'book_details' ? { book: selectedBook } : null);
      }).catch(function (error) {
        console.error('Unable to authenticate with secure password storage.', error);
        showFormError('login-alert', 'login-alert-text', error.message || 'Sign in failed. Please try again.');
      });
    });
  }

  function bootstrapAdministrator() {
    var email = window.prompt('First-time setup: enter the university email for the library administrator. Cancel to leave setup.');
    if (!email) {
      redirectToLogin('admin_dashboard');
      return;
    }
    email = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      window.alert('Enter a valid email address, then open the Admin Dashboard to try setup again.');
      redirectToLogin('admin_dashboard');
      return;
    }
    var password = window.prompt('Create a password of at least 12 characters for the administrator account.');
    if (!password || password.length < 12) {
      window.alert('Administrator passwords must be at least 12 characters. Open the Admin Dashboard to try setup again.');
      redirectToLogin('admin_dashboard');
      return;
    }
    if (users().some(function (user) { return user.role === 'admin' || user.email === email; })) {
      window.alert('An administrator account already exists. Sign in with that account.');
      redirectToLogin('admin_dashboard');
      return;
    }
    var confirmPassword = window.prompt('Confirm the administrator password.');
    if (password !== confirmPassword) {
      window.alert('Passwords did not match. Open the Admin Dashboard to try setup again.');
      redirectToLogin('admin_dashboard');
      return;
    }
    passwordHash(password).then(function (credentials) {
      var admin = { id: makeId('admin'), fullName: 'Library Administrator', studentId: 'LIB-' + Date.now().toString().slice(-6), email: email, department: 'library', role: 'admin', active: true, salt: credentials.salt, passwordHash: credentials.hash };
      var saved = users();
      saved.push(admin);
      write(keys.users, saved);
      window.alert('Administrator account created. Sign in to open the Admin Dashboard.');
      redirectToLogin('admin_dashboard');
    }).catch(function (error) {
      console.error('Unable to create the first administrator account.', error);
      window.alert(error.message || 'Administrator setup failed.');
    });
  }

  function detailBook() {
    var id = new URLSearchParams(location.search).get('book');
    return books().find(function (book) { return book.id === id; }) || books()[0];
  }

  function imagePath(book, number) {
    return new URL(book.coverPath || 'book_catalogue/images/image_' + (number || book.image || 1) + '.png', rootUrl).href;
  }

  function paintAvailability(element, available, availableLabel, unavailableLabel) {
    if (!element) return;
    element.textContent = available ? availableLabel : unavailableLabel;
    element.classList.toggle('bg-success-container', available);
    element.classList.toggle('text-on-success-container', available);
    element.classList.toggle('bg-warning-container', !available);
    element.classList.toggle('text-on-warning-container', !available);
  }

  function bindCatalogue() {
    var input = document.getElementById('catalogue-search');
    if (!input) return;
    var category = document.getElementById('category-filter');
    var availability = document.getElementById('availability-filter');
    var author = document.getElementById('author-filter');
    var count = document.getElementById('visible-count');
    var params = new URLSearchParams(location.search);
    input.value = params.get('q') || '';
    if (params.get('category')) category.value = params.get('category');
    if (availability && !Array.from(availability.options).some(function (option) { return option.value === 'unavailable'; })) {
      availability.add(new Option('Unavailable', 'unavailable'));
    }
    books().forEach(function (book) {
      if (!Array.from(category.options).some(function (option) { return option.value === book.category; })) {
        category.add(new Option(book.category, book.category));
      }
    });

    var cardGrid = document.querySelector('.book-card') && document.querySelector('.book-card').parentElement;
    books().forEach(function (book) {
      var card = Array.from(document.querySelectorAll('.book-card')).find(function (item) {
        return item.querySelector('h3') && item.querySelector('h3').textContent.trim() === book.title;
      });
      if (!card && cardGrid) {
        card = document.querySelector('.book-card').cloneNode(true);
        cardGrid.appendChild(card);
      }
      if (!card) return;
      card.setAttribute('data-status', book.available > 0 ? 'available' : 'reserved');
      card.setAttribute('data-category', book.category);
      card.setAttribute('data-author', book.author);
      card.querySelector('img').src = imagePath(book);
      card.querySelector('img').alt = book.title + ' cover';
      card.querySelector('h3').textContent = book.title;
      card.querySelector('p').textContent = book.author;
      var badgeRow = card.querySelector('.flex.items-center.justify-between');
      var badge = badgeRow && badgeRow.querySelector('span');
      if (badge) {
        badge.textContent = book.available > 0 ? 'Available (' + book.available + ')' : 'Unavailable';
        badge.classList.toggle('bg-success-container', book.available > 0);
        badge.classList.toggle('text-on-success-container', book.available > 0);
        badge.classList.toggle('bg-warning-container', book.available <= 0);
        badge.classList.toggle('text-on-warning-container', book.available <= 0);
      }
      var year = badgeRow && badgeRow.querySelectorAll('span')[1];
      if (year) year.textContent = book.year;
      var link = card.querySelector('a[href]');
      if (link) {
        link.href = routeUrl('book_details', { book: book.id });
        link.textContent = book.available > 0 ? 'View Details' : 'Reserve Book';
      }
      card.addEventListener('click', function (event) {
        if (event.target.closest('a, button')) return;
        location.href = routeUrl('book_details', { book: book.id });
      });
      card.tabIndex = 0;
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          location.href = routeUrl('book_details', { book: book.id });
        }
      });
    });

    function apply() {
      var query = input.value.trim().toLowerCase();
      var categoryValue = category.value;
      var availabilityValue = availability.value;
      var authorValue = author.value.trim().toLowerCase();
      var shown = 0;
      document.querySelectorAll('.book-card').forEach(function (card) {
        var title = card.querySelector('h3').textContent.trim();
        var book = bookForTitle(title);
        if (!book) {
          card.hidden = true;
          return;
        }
        if (book) card.setAttribute('data-status', book.available > 0 ? 'available' : 'reserved');
        var searchable = (title + ' ' + (book ? book.author : card.getAttribute('data-author') || '') + ' ' + (book ? book.category : card.getAttribute('data-category') || '')).toLowerCase();
        var bookCategory = book ? book.category : card.getAttribute('data-category');
        var available = book ? book.available > 0 : card.getAttribute('data-status') === 'available';
        var visible = (!query || searchable.indexOf(query) !== -1) &&
          (categoryValue === 'all' || bookCategory === categoryValue) &&
          (availabilityValue === 'all' || (availabilityValue === 'available' && available) || (availabilityValue === 'unavailable' && !available) || (availabilityValue === 'reserved' && !available)) &&
          (!authorValue || (book ? book.author : card.getAttribute('data-author') || '').toLowerCase().indexOf(authorValue) !== -1);
        card.hidden = !visible;
        if (visible) shown++;
      });
      if (count) count.textContent = String(shown);
    }

    input.addEventListener('input', apply);
    category.addEventListener('change', apply);
    availability.addEventListener('change', apply);
    author.addEventListener('input', apply);
    document.getElementById('reset-filters-btn').addEventListener('click', function () {
      input.value = '';
      category.value = 'all';
      availability.value = 'all';
      author.value = '';
      apply();
    });
    var searchForm = input.closest('form');
    searchForm.addEventListener('submit', function (event) { event.preventDefault(); apply(); });
    apply();
  }

  function addHold(book, user) {
    var records = holds();
    if (records.some(function (hold) { return hold.userId === user.id && hold.bookId === book.id && hold.status !== 'cancelled' && hold.status !== 'picked-up'; })) {
      throw new Error('You already have an active reservation for this book.');
    }
    if (loans().some(function (loan) { return loan.userId === user.id && loan.bookId === book.id && loan.status === 'active'; })) {
      throw new Error('You already have this book checked out.');
    }
    if (loans().filter(function (loan) { return loan.userId === user.id && loan.status === 'active'; }).length >= 8) {
      throw new Error('Your account has reached the eight-book borrowing limit. Return a book before reserving another.');
    }
    var inventory = books();
    var selected = inventory.find(function (item) { return item.id === book.id; });
    var status = selected.available > 0 ? 'Ready for Pickup' : 'In Queue';
    if (status === 'Ready for Pickup') selected.available--;
    write(keys.books, inventory);
    records.push({ id: makeId('hold'), userId: user.id, bookId: book.id, createdAt: new Date().toISOString(), status: status });
    write(keys.holds, records);
  }

  function bindBookDetails() {
    var title = document.getElementById('book-title');
    if (!title) return;
    var book = detailBook();
    title.textContent = book.title;
    document.title = book.title + ' — Alderbrook University Library';
    var cover = document.querySelector('section[aria-labelledby="book-title"] img');
    if (cover) {
      cover.src = imagePath(book);
      cover.alt = 'Cover of ' + book.title + ' by ' + book.author;
    }
    var byline = title.parentElement.querySelector('p');
    if (byline) byline.innerHTML = 'By <span class="text-primary font-medium">' + escapeText(book.author) + '</span>';
    var description = title.parentElement.nextElementSibling;
    var recordDescription = book.description || 'Library catalogue record for ' + book.title + ' by ' + book.author + ', in the ' + book.category + ' collection.';
    if (description && description.tagName === 'P') description.textContent = recordDescription;
    var badgeText = document.getElementById('availability-status-text');
    var copies = document.getElementById('available-copies');
    if (badgeText) badgeText.textContent = book.available > 0 ? 'Available' : 'Unavailable';
    if (copies) {
      copies.textContent = String(book.available);
      if (copies.parentElement.lastChild && copies.parentElement.lastChild.nodeType === Node.TEXT_NODE) {
        copies.parentElement.lastChild.nodeValue = '\u00a0of ' + book.total + ' Copies in Collection';
      }
    }
    var badge = document.getElementById('availability-badge');
    if (badge) {
      badge.classList.toggle('bg-success-container', book.available > 0);
      badge.classList.toggle('text-on-success-container', book.available > 0);
      badge.classList.toggle('bg-warning-container', book.available <= 0);
      badge.classList.toggle('text-on-warning-container', book.available <= 0);
    }
    var category = title.parentElement.querySelector('div span');
    if (category) category.textContent = book.category;
    var specLabels = Array.from(document.querySelectorAll('dt'));
    var authorLabel = specLabels.find(function (label) { return label.textContent.trim() === 'Author'; });
    if (authorLabel && authorLabel.nextElementSibling) authorLabel.nextElementSibling.textContent = book.author;
    var categoryLabel = specLabels.find(function (label) { return label.textContent.trim() === 'Category'; });
    if (categoryLabel && categoryLabel.nextElementSibling) categoryLabel.nextElementSibling.textContent = book.category;
    var yearLabel = specLabels.find(function (label) { return label.textContent.trim() === 'Publication Year'; });
    if (yearLabel && yearLabel.nextElementSibling) yearLabel.nextElementSibling.textContent = book.year;
    ['Publisher', 'ISBN', 'Number of Pages'].forEach(function (name) {
      var label = specLabels.find(function (item) { return item.textContent.trim() === name; });
      if (label && label.nextElementSibling) label.nextElementSibling.textContent = 'Not provided';
    });
    var editionLabel = specLabels.find(function (label) { return label.textContent.trim() === 'Edition'; });
    if (editionLabel && editionLabel.nextElementSibling) editionLabel.nextElementSibling.textContent = 'Library catalogue record';
    var aboutText = document.querySelector('#about-book-heading + p');
    if (aboutText) aboutText.textContent = recordDescription;
    var callNumber = document.querySelector('section[aria-labelledby="book-title"] .max-w-\\[320px\\] > span:last-child');
    if (callNumber) callNumber.textContent = 'Catalog ID: ' + book.id.toUpperCase();
    document.querySelectorAll('main article').forEach(function (article) {
      var relatedBook = bookInText(article.textContent);
      if (!relatedBook) return;
      var status = article.querySelector('span.bg-success-container, span.bg-warning-container');
      paintAvailability(status, relatedBook.available > 0, 'Available', 'Unavailable');
      var author = article.querySelector('p');
      if (author) author.textContent = relatedBook.author;
      var relatedCover = article.querySelector('img');
      if (relatedCover) {
        relatedCover.src = imagePath(relatedBook);
        relatedCover.alt = relatedBook.title + ' cover';
      }
    });
    var borrow = document.getElementById('borrow-btn');
    if (borrow) {
      var borrowLabel = document.getElementById('borrow-btn-label');
      if (borrowLabel) borrowLabel.textContent = 'Reserve This Book';
      borrow.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        var user = currentUser();
        if (!user || user.role !== 'student') {
          redirectToLogin('book_details', book.id);
          return;
        }
        try {
          addHold(book, user);
          location.href = routeUrl('reservations', { book: book.id });
        } catch (error) {
          notice(error.message, 'error');
        }
      }, true);
    }
    var wishlist = document.getElementById('wishlist-btn');
    if (wishlist) {
      var saved = read('alderbrook.library.wishlist.' + (currentUser() || {}).id, []);
      if (saved.indexOf(book.id) !== -1) {
        wishlist.setAttribute('aria-pressed', 'true');
        document.getElementById('wishlist-icon').textContent = 'bookmark_added';
        document.getElementById('wishlist-label').textContent = 'Saved to Wishlist';
      }
      wishlist.addEventListener('click', function () {
        var user = currentUser();
        if (!user) {
          redirectToLogin('book_details', book.id);
          return;
        }
        var list = read('alderbrook.library.wishlist.' + user.id, []);
        var index = list.indexOf(book.id);
        if (index === -1) list.push(book.id);
        else list.splice(index, 1);
        write('alderbrook.library.wishlist.' + user.id, list);
      }, true);
    }
  }

  function dateLabel(date) {
    return new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  }

  function setBadge(cell, text, tone) {
    var span = document.createElement('span');
    span.className = 'px-3 py-1 rounded-sm ' + (tone === 'error' ? 'bg-error-container text-on-error-container' : tone === 'warning' ? 'bg-warning-container text-on-warning-container' : 'bg-success-container text-on-success-container') + ' font-label text-label-sm';
    span.textContent = text;
    cell.replaceChildren(span);
  }

  function renderLoans() {
    var tbody = document.querySelector('.loan-row') && document.querySelector('.loan-row').parentElement;
    if (!tbody) return;
    var template = document.querySelector('.loan-row');
    template.hidden = true;
    document.querySelectorAll('.loan-row:not([data-template])').forEach(function (row) { row.hidden = true; });
    var records = loans().filter(function (loan) { return loan.userId === currentUser().id; });
    records.forEach(function (loan) {
      var book = books().find(function (item) { return item.id === loan.bookId; });
      if (!book) return;
      var row = template.cloneNode(true);
      row.hidden = false;
      row.classList.remove('loan-row');
      row.setAttribute('data-template', 'generated');
      row.setAttribute('data-loan-id', loan.id);
      row.setAttribute('data-status', loan.status);
      row.querySelector('img').src = imagePath(book);
      row.querySelector('img').alt = book.title + ' cover';
      row.querySelector('td:nth-child(1) span').textContent = book.title;
      row.querySelector('td:nth-child(2)').textContent = book.author;
      row.querySelector('td:nth-child(3)').textContent = dateLabel(loan.borrowedAt);
      row.querySelector('.due-date-cell').textContent = dateLabel(loan.dueAt);
      setBadge(row.querySelector('.status-cell'), loan.status === 'returned' ? 'Returned' : (new Date(loan.dueAt) < new Date() ? 'Overdue' : 'Active'), new Date(loan.dueAt) < new Date() && loan.status !== 'returned' ? 'error' : 'success');
      if (loan.status === 'returned') {
        row.querySelector('.renew-loan-btn').hidden = true;
        row.querySelector('.return-loan-btn').hidden = true;
      }
      tbody.appendChild(row);
    });
    var filters = document.querySelectorAll('.filter-tab');
    if (filters.length >= 3) {
      filters[0].textContent = 'All Loans (' + records.length + ')';
      filters[1].textContent = 'Currently Borrowed (' + records.filter(function (loan) { return loan.status === 'active'; }).length + ')';
      filters[2].textContent = 'Returned (' + records.filter(function (loan) { return loan.status === 'returned'; }).length + ')';
    }
    filters.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var filter = tab.getAttribute('data-filter');
        tbody.querySelectorAll('[data-template="generated"]').forEach(function (row) {
          row.hidden = filter !== 'all' && row.getAttribute('data-status') !== filter;
        });
      });
    });
    tbody.addEventListener('click', function (event) {
      var button = event.target.closest('.renew-loan-btn, .return-loan-btn');
      if (!button) return;
      var row = button.closest('[data-loan-id]');
      if (!row) return;
      var entries = loans();
      var loan = entries.find(function (item) { return item.id === row.getAttribute('data-loan-id'); });
      if (!loan) return;
      if (button.classList.contains('renew-loan-btn')) {
        var hasHold = holds().some(function (hold) {
          return hold.userId === loan.userId && hold.bookId === loan.bookId && hold.status !== 'cancelled' && hold.status !== 'picked-up';
        });
        if (loan.renewals >= 2 || loan.status === 'returned' || hasHold) {
          notice(hasHold ? 'This loan cannot be renewed while another student is waiting for the book.' : 'This loan is no longer eligible for renewal.', 'error');
          return;
        }
        loan.dueAt = new Date(new Date(loan.dueAt).getTime() + 14 * 86400000).toISOString();
        loan.renewals = (loan.renewals || 0) + 1;
        row.querySelector('.due-date-cell').textContent = dateLabel(loan.dueAt);
        button.textContent = 'Renewed';
        button.disabled = true;
      } else {
        loan.status = 'returned';
        var bookRecord = books().find(function (item) { return item.id === loan.bookId; });
        if (bookRecord) {
          bookRecord.available = Math.min(bookRecord.total, bookRecord.available + 1);
          write(keys.books, books().map(function (item) { return item.id === bookRecord.id ? bookRecord : item; }));
          promoteQueuedHolds(bookRecord.id);
        }
        setBadge(row.querySelector('.status-cell'), 'Returned', 'success');
        button.textContent = 'Returned';
        button.disabled = true;
        var renewButton = row.querySelector('.renew-loan-btn');
        if (renewButton) renewButton.hidden = true;
        row.setAttribute('data-status', 'returned');
      }
      write(keys.loans, entries);
    });
  }

  function renderHolds() {
    var firstRow = document.querySelector('.hold-row');
    if (!firstRow) return;
    var tbody = firstRow.parentElement;
    var template = firstRow.cloneNode(true);
    document.querySelectorAll('.hold-row').forEach(function (row) { row.remove(); });
    var user = currentUser();
    var records = holds().filter(function (hold) { return hold.userId === user.id && hold.status !== 'cancelled' && hold.status !== 'picked-up'; });
    records.forEach(function (hold) {
      var book = books().find(function (item) { return item.id === hold.bookId; });
      if (!book) return;
      var row = template.cloneNode(true);
      row.setAttribute('data-hold-id', hold.id);
      row.querySelector('img').src = imagePath(book);
      row.querySelector('img').alt = book.title + ' cover';
      row.querySelector('td:nth-child(1) p:first-of-type').textContent = book.title;
      row.querySelector('td:nth-child(1) p:last-of-type').textContent = book.author;
      row.querySelector('td:nth-child(2)').textContent = dateLabel(hold.createdAt);
      row.querySelector('td:nth-child(3)').textContent = hold.status === 'Ready for Pickup' ? 'Ready at Main Desk' : 'In Queue';
      row.querySelector('td:nth-child(4)').textContent = hold.status === 'Ready for Pickup' ? 'Ready now' : 'Check with the circulation desk';
      setBadge(row.querySelector('td:nth-child(5)'), hold.status, hold.status === 'Ready for Pickup' ? 'success' : 'warning');
      var actionCell = row.querySelector('td:last-child > div') || row.querySelector('td:last-child');
      var pickup = row.querySelector('.pickup-btn');
      if (hold.status !== 'Ready for Pickup') pickup.hidden = true;
      pickup.addEventListener('click', function () {
        var activeLoans = loans();
        if (activeLoans.filter(function (loan) { return loan.userId === user.id && loan.status === 'active'; }).length >= 8) {
          notice('Your account has reached the eight-book borrowing limit. Return a book before collecting this hold.', 'error');
          return;
        }
        var updatedHolds = holds();
        var found = updatedHolds.find(function (item) { return item.id === hold.id; });
        var foundBook = books().find(function (item) { return item.id === hold.bookId; });
        if (!found || !foundBook || found.status !== 'Ready for Pickup') {
          notice('This book is no longer available for pickup.', 'error');
          return;
        }
        found.status = 'picked-up';
        write(keys.holds, updatedHolds);
        var borrowed = new Date();
        activeLoans.push({ id: makeId('loan'), userId: user.id, bookId: foundBook.id, borrowedAt: borrowed.toISOString(), dueAt: new Date(borrowed.getTime() + 21 * 86400000).toISOString(), status: 'active', renewals: 0 });
        write(keys.loans, activeLoans);
        location.reload();
      });
      var cancel = row.querySelector('.cancel-hold-btn');
      cancel.addEventListener('click', function () {
        var updated = holds();
        var found = updated.find(function (item) { return item.id === hold.id; });
        if (found) {
          found.status = 'cancelled';
          if (found.status === 'cancelled' && hold.status === 'Ready for Pickup') {
            var inventory = books();
            var inventoryBook = inventory.find(function (item) { return item.id === hold.bookId; });
            if (inventoryBook) {
              inventoryBook.available = Math.min(inventoryBook.total, inventoryBook.available + 1);
              write(keys.books, inventory);
              promoteQueuedHolds(inventoryBook.id);
            }
          }
        }
        write(keys.holds, updated);
        row.remove();
        updateHoldCounts();
      });
      tbody.appendChild(row);
    });
    var count = document.getElementById('hold-count');
    if (count) count.textContent = records.length + (records.length === 1 ? ' total hold' : ' total holds');
    var requested = new URLSearchParams(location.search).get('book');
    if (requested) {
      var selected = books().find(function (book) { return book.id === requested; });
      if (selected) notice('Reservation saved for ' + selected.title + '. Your request is listed below.');
    }
    updateHoldCounts();
  }

  function updateHoldCounts() {
    var user = currentUser();
    if (!user) return;
    var records = holds().filter(function (hold) { return hold.userId === user.id && hold.status !== 'cancelled' && hold.status !== 'picked-up'; });
    var summary = document.querySelectorAll('main section[aria-label="Reservation Summary"] .font-headline.text-title-lg');
    if (summary[0]) summary[0].textContent = records.filter(function (hold) { return hold.status === 'Ready for Pickup'; }).length + ' Reserved Volume' + (records.length === 1 ? '' : 's');
    if (summary[1]) summary[1].textContent = records.filter(function (hold) { return hold.status === 'In Queue'; }).length + ' Active Requests';
  }

  function promoteQueuedHolds(bookId) {
    var inventory = books();
    var book = inventory.find(function (item) { return item.id === bookId; });
    if (!book) return;
    var currentHolds = holds();
    var waiting = currentHolds.filter(function (hold) { return hold.bookId === bookId && hold.status === 'In Queue'; })
      .sort(function (left, right) { return new Date(left.createdAt) - new Date(right.createdAt); });
    var changed = false;
    while (book.available > 0 && waiting.length) {
      book.available--;
      waiting.shift().status = 'Ready for Pickup';
      changed = true;
    }
    if (changed) {
      write(keys.books, inventory);
      write(keys.holds, currentHolds);
    }
  }

  function renderStudentDashboard() {
    var user = currentUser();
    if (!user) return;
    var heading = document.querySelector('main h1');
    if (heading && heading.firstChild) heading.firstChild.textContent = 'Welcome back, ' + user.fullName;
    document.querySelectorAll('#student-sidebar p').forEach(function (element, index) {
      if (index === 0) element.textContent = user.fullName;
      if (index === 1) element.textContent = 'ID: ' + user.studentId;
    });
    var active = loans().filter(function (loan) { return loan.userId === user.id && loan.status === 'active'; });
    var activeHolds = holds().filter(function (hold) { return hold.userId === user.id && hold.status !== 'cancelled' && hold.status !== 'picked-up'; });
    var departmentNames = { cs: 'Computer Science', business: 'Business & Economics', engineering: 'Engineering', literature: 'Literature & Humanities', science: 'Natural Sciences', history: 'History', library: 'Library' };
    var profile = heading && heading.parentElement.parentElement.querySelector('p');
    if (profile) profile.textContent = 'B.S. ' + (departmentNames[user.department] || user.department) + ' · Borrowing Limit: ' + active.length + ' of 8 books used';
    var summary = document.querySelectorAll('section[aria-label="Account Summary Statistics"] .font-headline.text-headline-md');
    if (summary[0]) summary[0].textContent = active.length + ' Books';
    if (summary[1]) summary[1].textContent = activeHolds.length + ' Holds';
    if (summary[2]) summary[2].textContent = active.filter(function (loan) { return new Date(loan.dueAt) < new Date(); }).length + ' Books';
    var summaryCards = document.querySelectorAll('section[aria-label="Account Summary Statistics"] > div');
    var dueSoon = active.filter(function (loan) { return new Date(loan.dueAt) - new Date() < 5 * 86400000; }).length;
    if (summaryCards[0] && summaryCards[0].querySelectorAll('p')[2]) {
      summaryCards[0].querySelectorAll('p')[2].textContent = dueSoon + (dueSoon === 1 ? ' volume due soon' : ' volumes due soon');
    }
    var readyHolds = activeHolds.filter(function (hold) { return hold.status === 'Ready for Pickup'; }).length;
    if (summaryCards[1] && summaryCards[1].querySelectorAll('p')[2]) {
      summaryCards[1].querySelectorAll('p')[2].textContent = readyHolds + (readyHolds === 1 ? ' copy ready for pickup' : ' copies ready for pickup');
    }
    var borrowedNav = document.querySelector('#student-sidebar a[href*="my_borrowed_books"]');
    var holdNav = document.querySelector('#student-sidebar a[href*="reservations"]');
    if (borrowedNav && borrowedNav.lastElementChild) borrowedNav.lastElementChild.textContent = String(active.length);
    if (holdNav && holdNav.lastElementChild) holdNav.lastElementChild.textContent = String(activeHolds.length);
    document.querySelectorAll('section[aria-labelledby="recommended-heading"] article').forEach(function (article) {
      var recommended = bookInText(article.textContent);
      if (!recommended) return;
      paintAvailability(article.querySelector('span'), recommended.available > 0, 'Available', 'Unavailable');
      var author = article.querySelector('p');
      if (author) author.textContent = recommended.author;
    });
    document.querySelectorAll('main .renew-btn').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        var row = button.closest('div');
        var title = row && row.querySelector('h3');
        var book = title && bookForTitle(title.textContent);
        var loan = book && loans().find(function (item) { return item.userId === user.id && item.bookId === book.id && item.status === 'active'; });
        if (!loan) {
          notice('No active loan was found for this book.', 'error');
          return;
        }
        var hasHold = holds().some(function (hold) {
          return hold.userId === user.id && hold.bookId === book.id && hold.status !== 'cancelled' && hold.status !== 'picked-up';
        });
        if (loan.renewals >= 2 || hasHold) {
          notice(hasHold ? 'This loan cannot be renewed while another student is waiting for the book.' : 'This loan has reached its renewal limit.', 'error');
          return;
        }
        loan.dueAt = new Date(new Date(loan.dueAt).getTime() + 14 * 86400000).toISOString();
        loan.renewals = (loan.renewals || 0) + 1;
        write(keys.loans, loans().map(function (item) { return item.id === loan.id ? loan : item; }));
        var dueDate = row.querySelector('p');
        if (dueDate) dueDate.textContent = book.author + ' · Due ' + dateLabel(loan.dueAt);
        button.textContent = 'Renewed (+14 Days)';
        button.disabled = true;
      }, true);
    });
    var list = document.querySelector('section[aria-labelledby="borrowed-heading"] .divide-y');
    if (list) {
      list.replaceChildren();
      active.slice(0, 3).forEach(function (loan) {
        var book = books().find(function (item) { return item.id === loan.bookId; });
        if (!book) return;
        var item = document.createElement('div');
        item.className = 'p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4';
        item.innerHTML = '<div class="flex items-center gap-4"><img class="w-12 h-16 object-contain bg-surface rounded-sm border border-outline-variant shrink-0" alt=""><div><h3 class="font-headline text-title-md text-primary"></h3><p class="font-body text-body-sm text-on-surface-variant mb-1.5"></p><span class="px-2.5 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm">Active Loan</span></div></div><a class="font-label text-label-md text-secondary hover:text-primary" href=""></a>';
        item.querySelector('img').src = imagePath(book);
        item.querySelector('img').alt = book.title + ' cover';
        item.querySelector('h3').textContent = book.title;
        item.querySelector('p').textContent = book.author + ' · Due ' + dateLabel(loan.dueAt);
        var link = item.querySelector('a');
        link.href = routeUrl('my_borrowed_books');
        link.textContent = 'Manage Loan';
        list.appendChild(item);
      });
      if (!active.length) {
        var empty = document.createElement('p');
        empty.className = 'p-5 font-body text-body-md text-on-surface-variant';
        empty.textContent = 'You do not have any borrowed books yet.';
        list.appendChild(empty);
      }
    }
  }

  function bindHomeSearch() {
    var form = document.querySelector('main form[role="search"]');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var query = form.querySelector('input[type="search"]').value.trim();
      location.href = routeUrl('book_catalogue', { q: query });
    });
    document.querySelectorAll('main article').forEach(function (article) {
      var book = bookForTitle(article.querySelector('h3') && article.querySelector('h3').textContent);
      var link = article.querySelector('a[href]');
      if (!book) {
        article.hidden = true;
        return;
      }
      if (book && link) {
        link.href = routeUrl('book_details', { book: book.id });
        var status = Array.from(article.querySelectorAll('span')).find(function (span) {
          return /available|reserved|unavailable/i.test(span.textContent.trim());
        });
        paintAvailability(status, book.available > 0, 'Available', 'Unavailable');
        article.addEventListener('click', function (event) {
          if (event.target.closest('a, button')) return;
          location.href = routeUrl('book_details', { book: book.id });
        });
        article.tabIndex = 0;
        article.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            location.href = routeUrl('book_details', { book: book.id });
          }
        });
      }
    });
    document.querySelectorAll('#categories a[href]').forEach(function (anchor) {
      var text = anchor.lastElementChild ? anchor.lastElementChild.textContent.trim() : anchor.textContent.trim();
      anchor.href = routeUrl('book_catalogue', { category: text === 'Business & Economics' ? 'Economics' : text });
    });
    var featuredTitle = Array.from(document.querySelectorAll('main h2')).find(function (heading) {
      return heading.textContent.trim() === 'Introduction to Algorithms';
    });
    var featuredBook = bookForTitle('Introduction to Algorithms');
    if (featuredTitle && featuredBook) {
      var featuredStatus = featuredTitle.parentElement.querySelector('span.bg-success-container, span.bg-warning-container');
      paintAvailability(featuredStatus, featuredBook.available > 0, 'Available', 'Unavailable');
    }
  }

  function bindContact() {
    var form = document.querySelector('#contact form');
    if (!form) return;
    var name = document.getElementById('c-name');
    var email = document.getElementById('c-email');
    var message = document.getElementById('c-msg');
    name.required = true;
    email.required = true;
    message.required = true;
    var contactEmail = Array.from(document.querySelectorAll('main p span')).find(function (element) {
      return element.textContent.trim() === 'circulation@alderbrook.edu';
    });
    if (contactEmail) {
      var emailLink = document.createElement('a');
      emailLink.href = 'mailto:circulation@alderbrook.edu';
      emailLink.textContent = contactEmail.textContent;
      contactEmail.replaceWith(emailLink);
    }
    var contactPhone = Array.from(document.querySelectorAll('main p span')).find(function (element) {
      return element.textContent.trim() === '+1 (555) 234-8910';
    });
    if (contactPhone) {
      var phoneLink = document.createElement('a');
      phoneLink.href = 'tel:+15552348910';
      phoneLink.textContent = contactPhone.textContent;
      contactPhone.replaceWith(phoneLink);
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var subject = encodeURIComponent(document.getElementById('c-subject').value + ' — ' + name.value.trim());
      var body = encodeURIComponent('From: ' + name.value.trim() + ' (' + email.value.trim() + ')\n\n' + message.value.trim());
      location.href = 'mailto:circulation@alderbrook.edu?subject=' + subject + '&body=' + body;
    });
  }

  function bindAdmin() {
    if (page !== 'admin_dashboard') return;
    var addButton = document.getElementById('add-book-btn');
    if (addButton) addButton.addEventListener('click', function () {
      var choice = window.prompt('Library management: enter 1 to add a book, 2 to manage student accounts, 3 to manage reservations and loans, or 4 to edit/remove a book.', '1');
      if (choice === '1') addBookPrompt();
      else if (choice === '2') manageStudentsPrompt();
      else if (choice === '3') manageCirculationPrompt();
      else if (choice === '4') manageBookRecordsPrompt();
    });
    updateAdminMetrics();
  }

  function addBookPrompt() {
    var title = window.prompt('Book title:');
    if (!title) return;
    var author = window.prompt('Author:');
    var category = window.prompt('Category (Computer Science, Engineering, History, Science, Economics, Literature):');
    var total = Number(window.prompt('Number of copies:', '1'));
    if (!author || !category || !Number.isInteger(total) || total < 1) {
      window.alert('Enter an author, category, and a positive whole number of copies.');
      return;
    }
    var records = books();
    if (records.some(function (book) { return book.title.toLowerCase() === title.trim().toLowerCase(); })) {
      window.alert('A book with that title already exists.');
      return;
    }
    records.push({ id: makeId('book'), title: title.trim(), author: author.trim(), category: category.trim(), year: String(new Date().getFullYear()), total: total, available: total, image: 1 });
    write(keys.books, records);
    window.alert('Book added to the library catalogue.');
    var noticeBox = document.getElementById('catalog-notice');
    var noticeText = noticeBox && noticeBox.querySelector('.font-body');
    if (noticeText) noticeText.textContent = title.trim() + ' was added to the library catalogue.';
    updateAdminMetrics();
  }

  function manageStudentsPrompt() {
    var records = users().filter(function (user) { return user.role === 'student'; });
    if (!records.length) {
      window.alert('There are no registered student accounts yet.');
      return;
    }
    var list = records.map(function (user) { return user.email + ' — ' + user.fullName + (user.active === false ? ' (disabled)' : ''); }).join('\n');
    var email = window.prompt('Student accounts:\n' + list + '\n\nEnter a student email to enable/disable that account.');
    if (!email) return;
    var match = records.find(function (user) { return user.email === email.trim().toLowerCase(); });
    if (!match) {
      window.alert('No student account matches that email.');
      return;
    }
    match.active = match.active === false;
    write(keys.users, users().map(function (user) { return user.id === match.id ? match : user; }));
    window.alert(match.fullName + '\'s account is now ' + (match.active ? 'enabled.' : 'disabled.'));
    updateAdminMetrics();
  }

  function manageBookRecordsPrompt() {
    var records = books();
    var titles = records.map(function (book) { return book.title; }).join('\n');
    var title = window.prompt('Book records:\n' + titles + '\n\nEnter a book title to edit its author/category/year or remove the record.');
    if (!title) return;
    var selected = bookForTitle(title);
    if (!selected) return window.alert('No book matches that title.');
    var action = window.prompt('Enter 1 to update metadata or 2 to remove this book record.', '1');
    if (action === '1') {
      var author = window.prompt('Author:', selected.author);
      var category = window.prompt('Category:', selected.category);
      var year = window.prompt('Publication year:', selected.year);
      if (!author || !category || !/^(?:\d{4}|Not listed)$/i.test(year || '')) return window.alert('Enter an author, category, and four-digit year (or "Not listed").');
      selected.author = author.trim();
      selected.category = category.trim();
      selected.year = year;
      write(keys.books, records.map(function (book) { return book.id === selected.id ? selected : book; }));
      window.alert('Book catalogue record updated.');
      return;
    }
    if (action === '2') {
      var referenced = loans().some(function (loan) { return loan.bookId === selected.id && loan.status === 'active'; }) ||
        holds().some(function (hold) { return hold.bookId === selected.id && hold.status !== 'cancelled' && hold.status !== 'picked-up'; });
      if (referenced) return window.alert('This book has active loans or reservations and cannot be removed yet.');
      write(keys.books, records.filter(function (book) { return book.id !== selected.id; }));
      window.alert('Book catalogue record removed.');
      updateAdminMetrics();
    }
  }

  function manageCirculationPrompt() {
    var choice = window.prompt('Enter 1 to issue a loan to a student, 2 to change book copies, or 3 to cancel a reservation.', '1');
    if (choice === '1') {
      var account = window.prompt('Student email:');
      var student = users().find(function (user) { return user.role === 'student' && user.email === String(account || '').trim().toLowerCase() && user.active !== false; });
      if (!student) return window.alert('No active student account matches that email.');
      var title = window.prompt('Book title:');
      var book = bookForTitle(title);
      if (!book || book.available < 1) return window.alert('No available book matches that title.');
      var studentLoans = loans().filter(function (loan) { return loan.userId === student.id && loan.status === 'active'; });
      if (studentLoans.length >= 8 || studentLoans.some(function (loan) { return loan.bookId === book.id; })) {
        return window.alert('The student has reached the eight-book limit or already has this title checked out.');
      }
      book.available--;
      write(keys.books, books().map(function (item) { return item.id === book.id ? book : item; }));
      var now = new Date();
      var records = loans();
      records.push({ id: makeId('loan'), userId: student.id, bookId: book.id, borrowedAt: now.toISOString(), dueAt: new Date(now.getTime() + 21 * 86400000).toISOString(), status: 'active', renewals: 0 });
      write(keys.loans, records);
      window.alert('Loan recorded for ' + student.fullName + '.');
    } else if (choice === '2') {
      var bookTitle = window.prompt('Book title to update:');
      var selected = bookForTitle(bookTitle);
      if (!selected) return window.alert('No book matches that title.');
      var newTotal = Number(window.prompt('New total copy count:', String(selected.total)));
      var checkedOut = selected.total - selected.available;
      if (!Number.isInteger(newTotal) || newTotal < checkedOut) return window.alert('Total copies cannot be lower than the number currently borrowed.');
      selected.total = newTotal;
      selected.available = newTotal - checkedOut;
      write(keys.books, books().map(function (item) { return item.id === selected.id ? selected : item; }));
      promoteQueuedHolds(selected.id);
      window.alert('Book copy count updated.');
    } else if (choice === '3') {
      var holdsNow = holds().filter(function (hold) { return hold.status !== 'cancelled' && hold.status !== 'picked-up'; });
      var holdList = holdsNow.map(function (hold) { var book = books().find(function (item) { return item.id === hold.bookId; }); return hold.id + ' — ' + (book ? book.title : 'Unknown book'); }).join('\n');
      var holdId = window.prompt('Active reservations:\n' + (holdList || 'No active reservations') + '\n\nEnter reservation ID to cancel:');
      var selectedHold = holdsNow.find(function (hold) { return hold.id === holdId; });
      if (!selectedHold) return;
      var wasReadyForPickup = selectedHold.status === 'Ready for Pickup';
      selectedHold.status = 'cancelled';
      write(keys.holds, holds().map(function (hold) { return hold.id === selectedHold.id ? selectedHold : hold; }));
      if (wasReadyForPickup) {
        var inventory = books();
        var reservedBook = inventory.find(function (book) { return book.id === selectedHold.bookId; });
        if (reservedBook) {
          reservedBook.available = Math.min(reservedBook.total, reservedBook.available + 1);
          write(keys.books, inventory);
          promoteQueuedHolds(reservedBook.id);
        }
      }
      window.alert('Reservation cancelled.');
    }
    updateAdminMetrics();
  }

  function updateAdminMetrics() {
    var metrics = document.querySelectorAll('main section[aria-label="Library Key Metrics"] .font-headline');
    if (metrics.length >= 4) {
      metrics[0].textContent = books().reduce(function (sum, book) { return sum + book.total; }, 0).toLocaleString();
      metrics[1].textContent = users().filter(function (user) { return user.role === 'student' && user.active !== false; }).length.toLocaleString();
      metrics[2].textContent = loans().filter(function (loan) { return loan.status === 'active'; }).length.toLocaleString();
      metrics[3].textContent = loans().filter(function (loan) { return loan.status === 'active' && new Date(loan.dueAt) < new Date(); }).length.toLocaleString();
    }
  }

  function init() {
    wireLinks();
    if (!protectPage()) return;
    bindRegistration();
    bindLogin();
    bindHomeSearch();
    bindCatalogue();
    bindBookDetails();
    bindContact();
    bindAdmin();
    if (page === 'student_dashboard') renderStudentDashboard();
    if (page === 'my_borrowed_books') renderLoans();
    if (page === 'reservations') renderHolds();
    var user = currentUser();
    if (user && page === 'admin_dashboard') {
      var adminName = document.querySelector('#admin-sidebar p');
      if (adminName) adminName.textContent = user.fullName;
    }
  }

  try {
    init();
  } catch (error) {
    console.error('Alderbrook Library could not initialize.', error);
    notice(error.message || 'The library website could not load its saved data.', 'error');
  }
})();
