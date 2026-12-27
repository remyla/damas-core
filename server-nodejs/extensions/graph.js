/*
 * graph.js - damas-core
 * Licensed under the GNU GPL v3
 */
module.exports = function (app) {
    var db = app.locals.db;
    var conf = app.locals.conf.graph;
    var self = this;

    /**
     * Retrieve a directed graph, specifying leaf(ves) and following the links backwards
     * @param {Array} ids - A list of node identifiers to start from
     * @param {Integer} depth - number of maximum recursions, specify 0 for no limit
     * @param {Function} callback - (err, result) err: boolean, result: array of identifiers or undefined
     */
    self.graph_backwards = function (ids, depth, callback){
        var recurse = function( ids, depth, callback ) {
            db.links_r(ids, depth, [], function (err, links) {
                if (err || !links) {
                    callback(true);
                    return;
                }
                var n_ids = ids;
                for (l in links) {
                    if (undefined != links[l].src_id) {
                        if (0 > n_ids.indexOf(links[l].src_id)) {
                            n_ids.push(links[l].src_id);
                        }
                    }
                    n_ids.push(links[l]._id);
                }
                callback(false, n_ids);
            });
        };
        if (conf.multigraphs) {
            db.read(ids, (err, res) => {
                for (o of res) {
                    if (o.src_id) {
                        ids.push(o.src_id);
                    }
                }
                return recurse(ids, depth, callback);
            });
        }
        else {
            recurse(ids, depth, callback);
        }
    }; // graph_backwards()

    /**
     * Retrieve a directed graph from the specified source nodes (follow the directed links)
     * @param {Array} ids - A list of node identifiers to start from
     * @param {Integer} depth - number of maximum recursions, specify 0 for no limit
     * @param {Function} callback - (err, result) err: boolean, result: array of identifiers or undefined
     */
    self.graph_forwards = function (ids, depth, callback){
        var recurse = function( ids, depth, callback ) {
            db.links(ids, depth, [], function (err, links) {
                if (err || !links) {
                    callback(true);
                    return;
                }
                var n_ids = ids;
                for (l in links) {
                    if (undefined != links[l].tgt_id) {
                        if (0 > n_ids.indexOf(links[l].tgt_id)) {
                            n_ids.push(links[l].tgt_id);
                        }
                    }
                    n_ids.push(links[l]._id);
                }
                callback(false, n_ids);
            });
        };
        if (conf.multigraphs) {
            db.read(ids, (err, res) => {
                for (o of res) {
                    if (o.tgt_id) {
                        ids.push(o.tgt_id);
                    }
                }
                return recurse(ids, depth, callback);
            });
        }
        else {
            recurse(ids, depth, callback);
        }
    }; // graph_forwards()

    /**
     * DEPRECATED. Use the equivalent graph_backwards + read operation instead
     * Retrieve the graph from the specified target nodes (follow the directed link backwards)
     * @param {Array} ids - Array of node indexes
     * @param {Integer} depth - number of maximum recursions, specify 0 for no limit
     * @param {Function} callback - function (err, result) to call
     */
    self.graph = function (ids, depth, callback){
        var recurse = function( ids, depth, callback ) {
            db.links_r(ids, depth, [], function (err, links) {
                if (err || !links) {
                    callback(true);
                    return;
                }
                var n_ids = ids;
                for (l in links) {
                    if (undefined != links[l].src_id) {
                        if (0 > n_ids.indexOf(links[l].src_id)) {
                            n_ids.push(links[l].src_id);
                        }
                    }
                }
                db.read(n_ids, function (error, nodes) {
                    if (error || !nodes) {
                        callback(true);
                        return;
                    }
                    for (var l in links) {
                        nodes.push(links[l]);
                    }
                    callback(false, nodes);
                });
            });
        };
        if (conf.multigraphs) {
            db.read(ids, (err, res) => {
                for (o of res) {
                    if (o.tgt_id) {
                        ids.push(o.src_id);
                    }
                }
                return recurse(ids, depth, callback);
            });
        }
        else {
            recurse(ids, depth, callback);
        }
    }; // graph()



    self.routes = [];

    /*
     * graph_backwards()
     *
     * Method: GET
     * URI: /api/graph_backwards/
     *
     * Retrieve the graph of nodes by following the links targeting them
     *
     * HTTP status codes:
     * - 200: OK (graph retrieved)
     * - 207: Multi-Status (some nodes do not exist)
     * - 400: Bad request (not formatted correctly)
     * - 404: Not Found (all the nodes do not exist)
     * - 500: Internal Server Error (could not access the database)
     */
    self.routes.graph_backwards = function (req, res) {
        var depth = req.params.depth || 0;
        var ids = getRequestIds(req);
        if (!ids) {
            return httpStatus(res, 400, 'Graph');
        }
        self.graph_backwards(ids, depth, function (error, nodes) {
            if (error) {
                return httpStatus(res, 500, 'Graph');
            }
            var response = getMultipleResponse(nodes);
            if (response.fail) {
                httpStatus(res, 404, 'Graph');
            } else if (response.partial) {
                httpStatus(res, 207, nodes);
            } else {
                httpStatus(res, 200, nodes); // Always send an array for graph
            }
        });
    }; // graph_backwards()

    self.routes.graph_forwards = function (req, res) {
        var depth = req.params.depth || 0;
        var ids = getRequestIds(req);
        if (!ids) {
            return httpStatus(res, 400, 'Graph');
        }
        self.graph_forwards(ids, depth, function (error, nodes) {
            if (error) {
                return httpStatus(res, 500, 'Graph');
            }
            var response = getMultipleResponse(nodes);
            if (response.fail) {
                httpStatus(res, 404, 'Graph');
            } else if (response.partial) {
                httpStatus(res, 207, nodes);
            } else {
                httpStatus(res, 200, nodes); // Always send an array for graph
            }
        });
    }; // graph_forwards()

    /*
     * graph()
     *
     * Method: GET
     * URI: /api/graph/
     *
     * Retrieve the graph of nodes by following the links targeting them
     *
     * HTTP status codes:
     * - 200: OK (graph retrieved)
     * - 207: Multi-Status (some nodes do not exist)
     * - 400: Bad request (not formatted correctly)
     * - 404: Not Found (all the nodes do not exist)
     * - 500: Internal Server Error (could not access the database)
     */
    self.routes.graph = function (req, res) {
        var depth = req.params.depth || 0;
        var ids = getRequestIds(req);
        if (!ids) {
            return httpStatus(res, 400, 'Graph');
        }

        self.graph(ids, depth, function (error, nodes) {
            if (error) {
                return httpStatus(res, 500, 'Graph');
            }
            var response = getMultipleResponse(nodes);
            if (response.fail) {
                httpStatus(res, 404, 'Graph');
            } else if (response.partial) {
                httpStatus(res, 207, nodes);
            } else {
                httpStatus(res, 200, nodes); // Always send an array for graph
            }
        });
    }; // graph()

    app.get('/api/graph_forwards/:depth/:id(*)', self.routes.graph_forwards);
    app.post('/api/graph_forwards/:depth', self.routes.graph_forwards);
    app.get('/api/graph_backwards/:depth/:id(*)', self.routes.graph_backwards);
    app.post('/api/graph_backwards/:depth', self.routes.graph_backwards);
    // deprecated, graph retro-compatibility
    app.get('/api/graph/:depth/:id(*)', self.routes.graph);
    app.post('/api/graph/:depth', self.routes.graph);

    return self;

};
