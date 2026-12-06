-- AccessAble database setup
-- Run this file in MySQL 8 (for example from the phpMyAdmin SQL tab).

CREATE DATABASE IF NOT EXISTS accessable
  CHARACTER SET utf8mb4;
USE accessable;

CREATE TABLE IF NOT EXISTS scans (
  scan_id INT AUTO_INCREMENT PRIMARY KEY,
  url VARCHAR(2048) NOT NULL,
  scanned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total_issues INT NOT NULL DEFAULT 0,
  critical_count INT NOT NULL DEFAULT 0,
  serious_count INT NOT NULL DEFAULT 0,
  moderate_count INT NOT NULL DEFAULT 0,
  minor_count INT NOT NULL DEFAULT 0,
  previous_scan_id INT NULL,
  INDEX idx_scans_url (url(255)),
  FOREIGN KEY (previous_scan_id) REFERENCES scans(scan_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS issues (
  issue_id INT AUTO_INCREMENT PRIMARY KEY,
  scan_id INT NOT NULL,
  rule_id VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NULL,
  description VARCHAR(500) NULL,
  help_url VARCHAR(500) NULL,
  wcag_tags VARCHAR(255) NULL,
  element_html TEXT NULL,
  selector TEXT NULL,
  INDEX idx_issues_scan (scan_id),
  FOREIGN KEY (scan_id) REFERENCES scans(scan_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rule_guides (
  rule_id VARCHAR(100) PRIMARY KEY,
  simple_explanation TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  fix_suggestion TEXT NOT NULL,
  example_before TEXT NULL,
  example_after TEXT NULL
);

REPLACE INTO rule_guides VALUES
('image-alt',
 'Every image needs a short text description (alt text) so people who cannot see the image still know what it shows.',
 'Screen readers read the alt text aloud to blind and low-vision users. Without it, the image is skipped or announced as just a file name.',
 'Add an alt attribute that describes the image. If the image is only decoration, use an empty alt (alt="").',
 '<img src="logo.png">',
 '<img src="logo.png" alt="AccessAble logo">'),

('button-name',
 'A button must have text or a label that says what it does.',
 'Screen reader users only hear "button" if it is empty, so they cannot tell what it does. Voice control users cannot say its name.',
 'Put visible text inside the button. For an icon-only button, add an aria-label that describes the action.',
 '<button></button>',
 '<button type="submit">Send</button>'),

('link-name',
 'A link must have text that tells people where it goes.',
 'Screen reader users often jump from link to link. An empty link is announced without any purpose, so nobody knows where it leads.',
 'Add clear text inside the link. For an icon link, add an aria-label that describes the destination.',
 '<a href="/about"></a>',
 '<a href="/about">About us</a>'),

('label',
 'Every form field needs a label that says what to type in it.',
 'Without a label, screen readers cannot tell users what a field is for. A label also makes the clickable area bigger, which helps people with motor difficulties.',
 'Add a label element connected to the field with matching for and id values. A placeholder alone is not a label.',
 '<input type="text">',
 '<label for="name">Your name</label> <input id="name" type="text">'),

('color-contrast',
 'Text must stand out enough from its background colour.',
 'Low contrast text is hard to read for people with low vision or colour blindness, and for anyone using a screen in bright sunlight.',
 'Use darker text or a lighter background. Normal text needs a contrast ratio of at least 4.5 to 1 (3 to 1 for large text).',
 '<p style="color:#bbbbbb; background:#ffffff;">Hello</p>',
 '<p style="color:#222222; background:#ffffff;">Hello</p>'),

('html-has-lang',
 'The page must say which language it is written in.',
 'Screen readers use the language to choose the right voice and pronunciation. Without it, text can be read with the wrong accent.',
 'Add a lang attribute to the html tag, such as lang="en".',
 '<html>',
 '<html lang="en">'),

('document-title',
 'Every page needs a title that describes what it is about.',
 'The title is the first thing a screen reader announces, and it also labels the browser tab, history and bookmarks.',
 'Add a short, meaningful title element inside the head of the page.',
 '<head></head>',
 '<head><title>Contact us - AccessAble</title></head>'),

('label-content-name-mismatch',
 'The hidden label of a button or link (its aria-label) must include the same words people can see on it.',
 'People who use voice control say the words they see on the screen. If the hidden label is different, the command fails and they cannot activate the control.',
 'Make the aria-label start with the visible text, or remove the aria-label so the visible text is used.',
 '<button aria-label="Submit form">Send</button>',
 '<button aria-label="Send form">Send</button>'),

('marquee',
 'Scrolling or moving text made with the marquee element cannot be paused or stopped.',
 'Moving text is hard to read for people with low vision or reading difficulties, and it can distract people with attention or cognitive disabilities.',
 'Remove the marquee element and show the text as normal static content. If movement is needed, give users a way to pause it.',
 '<marquee>Latest news</marquee>',
 '<p>Latest news</p>'),

('select-name',
 'A dropdown menu needs a label that says what the user is choosing.',
 'Screen reader users hear only "combo box" if the dropdown has no label, so they do not know what to select.',
 'Add a label element connected to the select with matching for and id values.',
 '<select><option>India</option></select>',
 '<label for="country">Country</label> <select id="country"><option>India</option></select>'),

('input-button-name',
 'A form button made with the input element needs text that says what it does.',
 'Without text, screen readers announce only "button", so users cannot tell what pressing it will do.',
 'Add a value attribute with clear text to the input button.',
 '<input type="submit">',
 '<input type="submit" value="Send">'),

('input-image-alt',
 'An image used as a button needs alt text that says what the button does.',
 'Screen reader users cannot see the picture, so the alt text is the only way they learn what the button does.',
 'Add an alt attribute that describes the action, not the picture.',
 '<input type="image" src="go.png">',
 '<input type="image" src="go.png" alt="Search">'),

('frame-title',
 'An iframe (an embedded page, video or map) needs a title that describes its content.',
 'Screen reader users move through frames by their titles. Without one, they cannot tell what is inside.',
 'Add a title attribute to the iframe that describes what it shows.',
 '<iframe src="map.html"></iframe>',
 '<iframe src="map.html" title="Map of our campus"></iframe>'),

('meta-viewport',
 'The page must not stop users from zooming in on mobile devices.',
 'People with low vision zoom in to read. Blocking zoom makes the page unusable for them.',
 'Remove user-scalable=no and any maximum-scale limit from the viewport meta tag.',
 '<meta name="viewport" content="width=device-width, user-scalable=no">',
 '<meta name="viewport" content="width=device-width, initial-scale=1">'),

('bypass',
 'The page needs a way to skip repeated blocks such as the menu and jump straight to the main content.',
 'Keyboard users would otherwise press Tab through every menu link on every page before reaching the content.',
 'Add a skip link at the top of the page, or use landmark elements like main and nav.',
 '<body><nav>...</nav><div>Content</div></body>',
 '<body><a href="#main">Skip to main content</a><nav>...</nav><main id="main">Content</main></body>'),

('aria-hidden-focus',
 'Content hidden from screen readers with aria-hidden must not contain items that can still be reached with the keyboard.',
 'Keyboard users would land on something that screen readers do not announce, which is confusing.',
 'Remove aria-hidden, or make the inner buttons and links unfocusable (for example with the hidden attribute or tabindex=-1).',
 '<div aria-hidden="true"><button>Close</button></div>',
 '<div><button>Close</button></div>'),

('nested-interactive',
 'A control such as a button or link must not contain another clickable control.',
 'Screen readers and keyboards handle nested controls badly, so one of them often cannot be used.',
 'Use only one interactive element. Move the inner control outside, or style one element to look like both.',
 '<a href="/home"><button>Home</button></a>',
 '<a href="/home">Home</a>'),

('list',
 'A list made with ul or ol may contain only list items.',
 'Screen readers announce how many items a list has. Other elements inside break that and confuse users.',
 'Put every item inside li elements, and keep other tags outside the list.',
 '<ul><div>One</div></ul>',
 '<ul><li>One</li></ul>'),

('scrollable-region-focusable',
 'A box that scrolls must be reachable with the keyboard.',
 'Keyboard users cannot scroll the content with the arrow keys if the box cannot receive focus.',
 'Add tabindex="0" to the scrollable box, or make sure it contains something focusable.',
 '<div style="overflow:auto; height:100px">Long text...</div>',
 '<div tabindex="0" style="overflow:auto; height:100px">Long text...</div>');

-- Optional: create a project user (choose your own password)
-- CREATE USER 'accessable_user'@'localhost' IDENTIFIED BY 'choose_a_password';
-- GRANT ALL PRIVILEGES ON accessable.* TO 'accessable_user'@'localhost';
-- FLUSH PRIVILEGES;