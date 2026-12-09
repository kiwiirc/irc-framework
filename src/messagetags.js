'use strict';

const Helpers = require('./helpers');

module.exports.decodeValue = decodeValue;
module.exports.encodeValue = encodeValue;
module.exports.decode = decode;
module.exports.encode = encode;

const tokens_map = {
    '\\\\': '\\',
    '\\:': ';',
    '\\s': ' ',
    '\\n': '\n',
    '\\r': '\r',
    '\\': '', // remove invalid backslashes
};

const token_lookup = /\\\\|\\:|\\s|\\n|\\r|\\/gi;

function decodeValue(value) {
    return value.replace(token_lookup, m => tokens_map[m] || '');
}

const vals_map = {
    '\\': '\\\\',
    ';': '\\:',
    ' ': '\\s',
    '\n': '\\n',
    '\r': '\\r',
};

const val_lookup = /\\|;| |\n|\r/gi;

function encodeValue(value) {
    return value.replace(val_lookup, m => vals_map[m] || '');
}

function decode(tag_str) {
    const tags = Object.create(null);

    tag_str.split(';').forEach(tag => {
        const parts = Helpers.splitOnce(tag, '=');
        const key = parts[0].toLowerCase();
        let value = parts[1] || '';

        if (!key) {
            return;
        }

        value = decodeValue(value);
        tags[key] = value;
    });

    return tags;
}

function encode(tags, separator = ';') {
    const parts = Object.keys(tags).map(key => {
        const val = tags[key];

        // Tags with no value are represented as booleans or empty strings (decode()
        // yields '' for both `foo` and `foo=`). The spec says empty and missing are
        // equivalent and that missing MUST NOT be turned into empty, so always send
        // these without an equals sign.
        if (typeof val === 'boolean' || val === null || val === undefined) {
            return key;
        }

        const encoded = encodeValue(val.toString());
        return encoded ? key + '=' + encoded : key;
    });

    return parts.join(separator);
}
