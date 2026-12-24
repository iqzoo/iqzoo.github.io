/** The server answers only the safe address. GitHub leads there by itself only while "Enforce HTTPS" is on in the repository's settings. */
if (location.protocol === 'http:' && location.hostname === 'playiqzoo.com') location.replace(location.href.replace('http:', 'https:'));
