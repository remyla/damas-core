/*
 * socket.js
 *
 * Emit server events using WebSocket
 * https://socket.io/
 *
 * depends on :
 * https://www.npmjs.com/package/socket.io
 *
 */

module.exports = function (app) {
    var debug = require('debug')('damas:extensions:socket');
    const { Server } = require('socket.io');
    var events = require('../events');

    var io = module.exports = new Server({});

    /*
     * Socket management
     */
    io.on('connection', function (socket) {
        debug('Socket client connected');
    
        socket.on('disconnect', function (reason) {
            debug('Socket client disconnected: ' + reason);
        });
    });

    /*
     * Listen to write operations on the database
     */
    events.attach('create', function (nodes) {
	// backward compatibility switch for existing socket clients,
        // can be moved to deprecated in 2027 then removed in 2028
        if (true === app.locals.conf.mongodb6.create_returns_obj ) {
            if (true === app.locals.conf.socket.fullObjects) {
                io.sockets.emit('create', nodes);
            }
            else {
                io.sockets.emit('create', nodes.map(n => n._id));
            }
        }
        else {
            io.sockets.emit('create', nodes);
        }
        this.next();
    });

    events.attach('update', function (nodes) {
        if (true === app.locals.conf.socket.fullObjects) {
            io.sockets.emit('update', nodes);
        }
        else {
            io.sockets.emit('update', nodes.map(n => n._id));
        }
        this.next();
    });

    events.attach('remove', function (nodes) {
        io.sockets.emit('remove', nodes);
        this.next();
    });

    debug('Running socket.io server');
    return io;
}


