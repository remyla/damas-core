Extensions
==========

The extensions give new behaviors to the damas-core nodejs-server like extending the API, managing user authentication, or permissions. This page gives a list of the extensions which are provided in this repository. The extensions are loaded at startup and are listed in the [configuration file](/server-nodejs/conf.json). They are loaded by order of appearance in that file. The extensions are defined using a simple format:
```json
{
    "extensions": {
        "extension_name": {
            "enable": true,
            "path": "extension_dir/extend.js",
            "conf": {}
        }
    }
}
```
Here is a dummy extension example:
```js
"aforge": {
    "enable": true,
    "path": "./aforge/aforge.js",
    "conf": {
        "apiKey": "________"
    }
}
```
**enable** and **conf** keys are optional. Omitting them means that the extension is enabled and that it does not need configuration. **path** and **conf** can be relative paths or absolute paths, and **conf** could be either an object containing configuration keys, or a string containing a path to an external JSON.

# List of available extensions {#list}
* [ejs](#ejs) - Enable EJS template engine
* [graph](#graph) - data structures: directed graphs and multigraphs
* [jwt](#jwt) - Authentication using JSON Web Tokens
* [jwt_delegate](#jwt_delegate) - Centralize authentication on a different server
* [last_activity](#last_activity) - Keep the time of users' last activity
* [markdown](#markdown) - Serve Markdown files using Marked html renderer
* [noauth](#noauth) - A user verification mechanism when authentication is disabled
* [prototype](#prototype) - data structures: JSON prototypes
* [restricted_keys](#restricted_keys) - Whitelist of writable keys depending on user class
* [socketio](#socketio) - Emit server events using Socket.IO (websockets)
* [static_routes](#static_routes) - Files and folders to be served by the server
* [ulid](#ulid) - Generate identifiers using ulid

Older extensions, less relevant but still functional 
* [dam](#dam) - operations for DAM (not maintained since 2021)
* [es6-polyfills](#es6-polyfills) - Polyfills for older systems
* [nodemailer](#nodemailer) - Send emails
* [prefer_https](#prefer_https) - Redirect HTTP queries to HTTPS
* [user_setup](#user_setup) - Manage user password reset

# Detailed description of extensions {#details}

## dam {#dam}
Provide operations for Digital Asset Management (asset lock, unlock, publish, version, comment). Used in production until 2021. **This section got good news for 2027**
* new routes defined:
  * **/api/lock** `PUT`
  * **/api/publish** `POST`
  * **/api/unlock** `PUT`
  * **/api/version**/id `POST`
  * **/api/comment** `POST`
  * **/api/file**/path `GET`
```js
"dam": {
    "enable": true,
    "path": "./extensions/dam.js",
    "conf": {
        "fileSystem": "/path/to/files/"
    }
}
```
* configuration options:
  * **fileSystem** `string` path to the directory containing the files (digital assets), aka project's root. This used to be a global configuration option, it may need an adaptation to point to the local extension conf
* source code:
  * [dam.js](dam.js)


## ejs {#ejs}
Prepare Express to use the EJS template engine. Required by the markdown extension.
* default configuration
```js
"ejs": {
    "enable": true,
    "path": "./extensions/ejs.js",
    "conf": {
        "views": "extensions/ejs"
    }
}
```
* configuration options:
  * **views** `string` path to the directory containing .ejs files (usually containing pages/ and partials/ subfolders inside)
* source code:
  * [ejs.js](ejs.js)

## es6-polyfills {#es6-polyfills}
Provide ES6 polyfills if the code is ran in a NodeJS which is not ES6.
(NodeJS v0.10.29 for instance, on older systems)
* default configuration:
```js
"es6_polyfills": {
    "enable": true,
    "path": "./extensions/es6_polyfills.js"
}
```
* source code:
  * [es6_polyfills.js](es6_polyfills.js)

## graph {#graph}
Create directed graphs using JSON nodes and edges. See the [Graph Data Structure documentation](../../docs/Data-Structures#graphs).
* new routes defined:
  * **/api/graph_backwards** `GET` `POST`
  * **/api/graph_forwards** `GET` `POST`
* default configuration:
```js
"graph": { 
    "enable": true,
    "path": "./extensions/graph.js"
    "conf": {
        "multigraphs": true
    }
}
```
* configuration options:
  * **multigraphs** `boolean` if true, an edge with same source and target is valid and included in responses. See this [Wikipedia article ⤴️](https://en.wikipedia.org/wiki/Multigraph) and this [Github issue ⤴️](https://github.com/remyla/damas-core/issues/292)
* source code:
  * [graph.js](graph.js)



## jwt {#jwt}
Implementation of JSON Web Token RFC7519 for user authentication
* dependencies: `jsonwebtoken` `express-jwt` `express-unless` `crypto` `cookie-parser` `ms`
* new routes defined:
  * **/api/createToken** `POST`
  * **/api/signIn** `POST`
  * **/api/verify** `GET`
* default configuration:
```js
"jwt": {
    "enable": false,
    "path": "./extensions/jwt.js",
    "conf": {
        "required": true,
        "passwordHashAlgorithm": "sha1",
        "secret": "webtokensecret",
        "exp": "1d",
        "username": "^[a-z][-a-z0-9_]*\$",
        "expressUse": "/api",
        "expressUnless": {
            "path": "/api/signIn/"
        }
    }
}
```
* configuration options:
  * **required** `boolean` if false, unauthenticated users are considered as `guest` users with read access
  * **passwordHashAlgorithm** `string` algorithm used to hash the passwords on server. `sha1` or `md5`
  * **secret** `string`  encryption salt
  * **exp** `number` token default expiration time default is `1d`. See [ms⤴](https://www.npmjs.com/package/ms)
  * **username** `string` accepted RegExp pattern for usernames at authentication. If undefined, accept all strings.
  * **expressUse** `string, regex or array` paths to protect with authentication
  * **expressUnless** `object` paths and methods to exclude from authentication
* source code:
  * [jwt.js](jwt.js)


See [Authentication](../../docs/Authentication.md), [express.use syntax⤴](https://expressjs.com/en/api.html#app.use), [express unless syntax⤴](https://www.npmjs.com/package/express-unless) [jwt.io⤴](https://jwt.io)

## jwt_delegate {#jwt_delegate}
Centralize authentication on a different server.
The user node is created/updated in the local server database [(learn more)](../../docs/Authentication.md#signin).
* dependencies: `xmlhttprequest-ssl`
* new routes defined:
  * **/api/signIn**
* default configuration :
```js
"jwt_delegate": {
    "enable": true,
    "path": "./extensions/jwt_delegate.js",
    "conf": { 
        "server": "https://syncplanet.io/api/signIn/"
    }
},
```
* configuration options:
  * **server** `string` upon signIn, create a new request and submit it to a remote server
* source code:
  * [jwt_delegate.js](jwt_delegate.js)

## last_activity {#last_activity}
Save the date when user makes a request.
* default configuration:
```js
"last_activity": {
    "enable": true,
    "path": "./extensions/last_activity.js"
},
```
* source code:
  * [last_activity.js](last_activity.js)

## markdown {#markdown}
Serve Markdown files as HTML, rendered using Marked and EJS. Resolves routes, README.md in directories and .md extension autocompletion.
* default configuration:
```js
"markdown": {
    "enable": true,
    "path": "./extensions/markdown.cjs",
    "conf": {
        "template": "pages/markdown.ejs",
        "title": "%s - damas-core",
        "unless": ["/api/", "/cli/damas", "/LICENSE"],
        "routes": {
            "/api/": "../",
            "/": "../"
        }
    }
}
```
* configuration options:
  * **template** `string` encapsulate the rendered html with the specified EJS template
  * **title** `string` provide a document title (`%s` is replaced with title found in the document or with the filename)
  * **routes** `object` hash table with `route:path` to make correspond a route to a folder or .md
* source code:
  * [markdown.cjs](markdown.cjs)
  * [markdown.mjs](markdown.mjs)
  * [markdown.ejs](ejs/pages/markdown.ejs)


## noauth {#noauth}
Provides basic mechanisms when authentication is disabled. In author mode, when creating a node, the IP address is used as author.
* new routes defined:
  * **/api/verify**
* default configuration:
```js
"noauth": {
    "enable": true,
    "path": "./extensions/auth-none.js"
}
```
* source code:
  * [auth-none.js](auth-none.js)

## nodemailer (not maintained) {#nodemailer}
Send email using [nodemailer ⤴️](https://www.npmjs.com/package/nodemailer)
* dependencies: `nodemailer`
* default configuration:
```
"nodemailer": {
    "enable": true,
    "path": "./extensions/nodemailer.js",
    "conf": {
        "transporter":{
            "host": "localhost",
            "port": 25, 
            "secure": false
        },  
        "from": "\"Sender\" <noreply@example.com>"
    }   
}  
```
* configuration options:
  * **transporter** `object` nodemailer configuration
  * **from** `string` default sender email address
* source code:
  * [nodemailer.js](nodemailer.js)

## prototype {#prototype}
Provides JSON elements inheritance. Specify an identifier in the **prototype** `string` key of an object to make it inherit from the specified object.
See the [Prototype Data Structure](../../docs/Data-Structures#prototypes).
* default configuration:
```js
"prototype": {
    "enable": true,
    "path": "./extensions/prototype.js"
}
```
* source code:
  * [prototype.js](prototype.js)


## restricted_keys {#restricted_keys}
Replace keys in requests by default ones if the user class is not in the whitelist. If the new value is defined as null, delete the key from the request.
* default configuration:
```js
"restricted_keys": {
    "enable": true,
    "path": "./extensions/restricted_keys.js",
    "conf": {
        "whitelist": ["admin"],
        "override": { "active": false, "author": null, "class": null, "time": null, "username": null }
    }
}
```
* configuration options:
  * **whitelist** `array` user classes that are not affected by key restriction
  * **override** `object` keys and behaviors upon updates
* source code:
  * [restricted_keys.js](restricted_keys.js)

## prefer_https {#prefer_https}
Make `http://` calls redirect to `https://`. We now use nginx for this, but it may be useful for your project.
* default configuration:
```js
"prefer_https": {
    "enable": false,
    "path": "./extensions/prefer_https.js"
}
```
* source code:
  * [prefer_https.js](prefer_https.js)

NOTE: The /.well-known is not redirected to allow letsencrypt authentication. See Express [res.redirect⤴](https://expressjs.com/en/api.html#res.redirect)

## socketio {#socketio}
Emit [server events](/docs/Event-API.md)
* dependencies: `socket.io`
* default configuration:
```js
"socketio": {
    "enable": true,
    "path": "./extensions/socketio.js",
    "conf": {
        "fullObjects": false
    }
}
```
* configuration options:
  * **fullObjects** `boolean` emit array of objects or array of identifiers along with the event type. Keep it to false unless you want backwards compatibility or unless you want to save a read request after an update operation
* source code:
  * [socketio.js](socketio.js)

## static_routes {#static_routes}
A list of relative or absolute paths to be served by the server. It contains server resources and possible HTML interfaces.
* new routes defined:
  * ***registered according to the configuration***
* default configuration:
```js
"static_routes": {
    "enable": true,
    "path": "./extensions/static_routes.js",
    "conf": {
        "routes": {
            "/": ["../", "../www"],
            "/signIn": "extensions/auth_signIn.html"
        }
     }
}
```
* configuration options:
  * **routes** `object` route -> path pairs to define as static routes.  If the value is an array, like `["../", "../www"]` it will look for a resource in each directory by order of appearance. 
* source code:
  * [static_routes.js](static_routes.js)


## ulid {#ulid}
Generate identifiers using ulid (https://github.com/ulid/spec)
* dependencies: `ulid`
* default configuration:
```js
"ulid": {
    "enable": true,
    "path": "./extensions/ulid.js",
    "conf": {
        "replacedPattern": "{#}"
    }
}
```
* configuration options:
  * **replacedPattern** `string` the text pattern to replace with the generated ulid identifier
* example:
```js
// create a new node, _id containing the pattern to replace by a ulid
damas.create({_id:"node_{#}"});
// return
// Object { _id: "node_01GW9F73XCD5FHNJSHTQHAQNA5" }
```
* source code:
  * [ulid.js](ulid.js)

## user_setup {#user_setup}
Lost password procedure using email and token verification.
* dependencies: `crypto`
* new routes defined:
  * **/api/lostPassword**
  * **/api/changePassword**
  * **/api/resetPassword**
* default configuration:
```json
"user_setup" : { 
    "enable": true,
    "path" : "./extensions/user_setup.js"
}
```
* source code:
  * [user_setup.js](user_setup.js)
