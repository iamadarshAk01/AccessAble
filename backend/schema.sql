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
 '<head><title>Contact us - AccessAble</title></head>');

-- Optional: create a project user (choose your own password)
-- CREATE USER 'accessable_user'@'localhost' IDENTIFIED BY 'choose_a_password';
-- GRANT ALL PRIVILEGES ON accessable.* TO 'accessable_user'@'localhost';
-- FLUSH PRIVILEGES;