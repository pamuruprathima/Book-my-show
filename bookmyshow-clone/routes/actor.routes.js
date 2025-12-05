const express = require('express');
const router = express.Router();
const actorController = require('../controllers/actor.controller');

router.post('/', actorController.createActor);       // Create actor
router.get('/', actorController.getAllActors);       // Get all actors
router.get('/:id', actorController.getActorById);    // Get actor by ID
router.put('/:id', actorController.updateActor);     // Update actor
router.delete('/:id', actorController.deleteActor);  // Delete actor

module.exports = router;
