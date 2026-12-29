-- Run once, after schema.sql.
insert into public.lessons (title, pillar, summary, position) values
('Basic Linux commands','learn','Move around and manage files with pwd, ls, cd, cp, mv and rm.',1),
('Networking basics','learn','IP addresses, ports, DNS and HTTP.',2),
('Script a log check','build','Write a small script that counts failed logins in a sample log.',3),
('Harden your accounts','secure','Use a password manager and turn on multi-factor authentication.',4);
insert into public.resources (title, url, pillar) values
('OWASP Top Ten','https://owasp.org/www-project-top-ten/','secure'),
('TryHackMe','https://tryhackme.com','learn');
insert into public.announcements (title, body) values ('Welcome to SecureLoom','Start with the Learn tab, then share what you are building.');
