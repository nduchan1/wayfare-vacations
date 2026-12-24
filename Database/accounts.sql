-- Database accounts used by the server. The passwords are for local use only.

CREATE USER IF NOT EXISTS 'wayfare_app'@'%' IDENTIFIED BY 'wayfare_app_local';
GRANT SELECT, INSERT, UPDATE, DELETE ON wayfare.* TO 'wayfare_app'@'%';

-- The MCP server can only read these two views, never the users table.
CREATE USER IF NOT EXISTS 'wayfare_reader'@'%' IDENTIFIED BY 'wayfare_reader_local';
GRANT SELECT ON wayfare.vacation_overview TO 'wayfare_reader'@'%';
GRANT SELECT ON wayfare.user_statistics TO 'wayfare_reader'@'%';
