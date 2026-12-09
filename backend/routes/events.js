//events.js
const express = require('express')

const {
    getEvents,
    getEvent,
    createEvent,
    deleteEvent,
    updateEvent,
    joinEvent,
    approveEvent,
    forAdmin1,
    
} = require('../controllers/eventController')
const requireAuth = require('../middleware/requireAuth')

const router = express.Router()

// require auth for all workout routes
router.use(requireAuth)

// GET all events
router.get('/', getEvents)

// Events waiting for an admin. Must come before '/:id', or Express reads "forAdmin" as an event id.
router.get('/forAdmin', forAdmin1);

// GET a single event
router.get('/:id', getEvent)

// POST a new event
router.post('/', createEvent)

// DELETE a event
router.delete('/:id', deleteEvent)


// UPDATE a circle
router.patch('/u', updateEvent)

router.patch('/add/:eventId', joinEvent)



router.patch('/approveEvent/:eventId', approveEvent)


module.exports = router