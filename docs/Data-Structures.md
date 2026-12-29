Data Structures
===

Organize the JSON data using data structures at the server level. This section provides a list of the structures available. The structures are defined using extensions, which can be toggled on and off and configured separately depending on your needs for a particular server instance.


# Prototypes {#prototypes}

JSON object inheritance using prototypes as explained in [Prototype-based programming ⤴️](https://en.wikipedia.org/wiki/Prototype-based_programming).

As an example, we have an existing JSON object :
```js
{
    "_id":"object_1"
}
```
Another object can inherit its keys from this object, specifying a special **prototype** key pointing to the identifier of the inherited object :
```json
{
    "_id":"object_2",
    "prototype":"object_1"
}
```

The mechanism is implemented on the server-side. The client-side is left untouched as the prototype is processed server-side and is transparent to the clients.

* Any key on the inherited object is visible on the inheriting object 
* the inheritance is resolved on the server, after we read the objects' keys, and before sending the result to the clients
* the inheriting object keys override inherited object keys
* NOT IMPLEMENTED YET: chained inheritance (beware of cycle redundancy)
* affects the **/api/read** operation only (**create**, **update**, **upsert** and **delete** work as usual)
* available as an extension that is agnostic from db used (no direct call to mongodb methods)

> if the object pointed by a prototype key could not be found, then the returned object is the regular object without any inheritance applied (no error is raised)


Defined in the [prototype extension](../server-nodejs/extensions/README.md#prototype).

# Graphs {#graphs}

Implementation of the [Directed Graphs ⤴️](https://en.wikipedia.org/wiki/Directed_graph) and [Multigraphs ⤴️](https://en.wikipedia.org/wiki/Multigraph)

### Example

A graph node can be any JSON node in the database:
```js
{
    "_id": "object_1",
    "note": "my node 1"
}
```
Let’s have a second node that we will connect to the previous one:
```js
{
    "_id": "object_2",
    "note": "my node 2"
}
```
Create an edge between them:
```js
{
    "_id": "edge_1",
    "src_id": "object_1",
    "tgt_id": "object_2",
    "note": "edge between the 2 nodes"
}
```

Then, calling [/api/graph_backwards](/docs/3-API-Reference.md#graph_backwards) and [/api graph_forwards](/docs/3-API-Reference.md#graph_forwards) on either node makes the server explore the objects according to the direction of the edge and gives the result in response.

The edges (the directed links between nodes) are objects as nodes, wearing key/values, with the reserved keys **src_id** and **tgt_id** referring to the **_id** of the nodes to link. Another edge example:

```js
{
    "_id": "lnk_01G0J7150FYJMCSPK118YGXB56",
    "src_id": "<sourcenode_id>",
    "tgt_id": "<targetnode_id>"
}
```

A multigraph edge, connected to the object `object_1` defined above, can be declared like this:

```js
{
    "_id": "lnk_01MAY71J82F37MHW8303QP7X8W",
    "src_id": "object_1",
    "tgt_id": "object_1"
}
```
This way, you can attach a loop edge to a node, which is included in the results when exploring graphs in both backwards and forwards directions.

See the [graph extension](../server-nodejs/extensions/README.md#graph) for more details about the implementation and for the configuration available.

