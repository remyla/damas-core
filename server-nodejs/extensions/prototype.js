/*
 * prototype.js
 *
 * Element Inheritance: get the keys from another element specifying an _id in
 * an element's `prototype` key. Subsequent /api/read operations on the element
 * provides seemless inheritance. The inherited keys are overidden if the same
 * keys are defined locally.
 *
 * - the /api/read operation is the only operation affected
 * - only 1 inheritance level
 *
 */
 
module.exports = function (app) {
    var events = require('../events');
    var db = app.locals.db;
    var debug = require('debug')('damas:extensions:prototype');
    events.attach('post-read', function (elements) {
        let prototypes_ids = [];
        let event = this;
        elements.map(function(o){
            if (o?.prototype) {
                prototypes_ids.push(o.prototype);
            }
        });
        prototypes_ids = [... new Set(prototypes_ids)];
        debug("found these prototypes:");
        debug(prototypes_ids);
        db.read(prototypes_ids, function(error, prototypes){
            var associative = {};
            for(var i=0; i<prototypes.length; i++){
                if (prototypes[i]) {
                    associative[prototypes[i]._id] = prototypes[i];
                }
            }
            for(var i=0; i<elements.length; i++){
                if (elements[i]?.prototype) {
                    elements[i] = Object.assign({}, associative[elements[i].prototype], elements[i]);
                }
            }
            event.next();
        });
   });
}


