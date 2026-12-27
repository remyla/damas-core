Connect
=======
This page explains how to connect to an existing damas-core server using the client API for the different available environments. You can test connecting your clients to the [https://damas.io public server](https://damas.io), and read the [installation guide](1-Installation) to setup a new server.

# Python {#python}
Visit [/py/](/py/) on this server or https://damas.io/py/ to get some instructions about how to connect to the demo server using python or follow the instructions below.

`damas_client.py` is a module containing the damas-core client API for Python. It is located under `/py/damas_client.py` in the damas-core repository. It depends on the `requests` module. On a Debian operating system you can install the `request` module using this command line:
```sh
$ sudo apt install python-requests
```

```python
# Example use in a Python console
# import the module
>>> import damas_client
```

Then connect to a running server and start working with the nodes:

```python
# connect to the server
>>> project = damas.http_connection('https://demo.damas.io')

# create a new element
>>> project.create({"key1":"value1","key2":"value2"})
{u'key2': u'value2', u'key1': u'value1', u'time': 1437469470133, u'_id': u'55ae0b1ed81e88357d77d0e9', u'author': u'xxx.xxx.xxx.xxx'}

# search for this element using the key it is wearing
>>> project.search("key1:value1")
[u'55ae0b1ed81e88357d77d0e9']

# read the node index
>>> project.read('55ae0b1ed81e88357d77d0e9')
[{u'key2': u'value2', u'key1': u'value1', u'time': 1437469470133, u'_id': u'55ae0b1ed81e88357d77d0e9', u'author': u'xxx.xxx.xxx.xxx'}]
```


# Javascript {#js}
The [/js/damas.js](/js/damas.js) in this repository is an AMD module containing the client API for Javascript. This module can be loaded in various environments.

You can use a web browser to visit the [Javascript-ready HTML page on this instance](/js/), or on the [demo server](https://damas.io/js/) and follow the instructions to start interacting with the damas-core API and the JSON data of the respective server.


## In HTML Documents {#html}
Include the library from a HTML document
```html
<html>
    <head>
        <script src="damas.js"></script>
        <script>
            damas.server = ''; // your server URL
            // your code here
        </script>
    </head>
    <body>
    </body>
</html>
```
> damas.server is set to an empty string if your page is directly served by damas-core

## Using requireJS {#jsmodule}
```js
require('damas.js');
damas.server = ''; // the server is on the localhost
damas.signIn("demoUser", "demoUserPassword", function(res){
    if (!res) {
        // login failed
        return;
    }
    damas.create({"key1":"value1","key2":"value2"});
});
```
Under NodeJS, the `xmlhttprequest` module is required:
```sh
npm install xmlhttprequest
```
Also, CustomEvent is used in this module. Comment the 2 lines invoking CustomEvent if needed under NodeJS. This module would become a ready-to-use npm module if we get more clients using NodeJS.  


# Command-line Interface {#cli}
https://demo.damas.io/cli/ gives explanations about the bash client and how to try it with the demo server.

## Install the command on your system {#usrbin}
Install from this repository:
```sh
cp cli/damas /usr/bin/damas
```
Install from the gitHub repository:
```sh
sudo curl -L "https://raw.githubusercontent.com/remyla/damas-core/experimental/cli/damas.sh)" -o /usr/bin/damas
```
Then make the command executable:
```sh
chmod +x /usr/bin/damas
```

The manual page of the command can be found at https://demo.damas.io/cli/ or in this repository under `/cli/README`.

If the server requires authentication (the demo server has no authentication) you can use `damas signin <username> <password>` command to get a token which is stored in `/tmp/damas-<username>'. Only root and you can read it and it is removed whenever the system reboots

# Next steps {#next}
Now that you have a running server and client environments you could continue reading the [API Reference](3-API-Reference) and the [Specifications](4-Specifications).

If you encounter any difficulty you could create an issue describing the problem in this repository and we will try to solve it.
