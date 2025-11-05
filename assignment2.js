const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// ✅ 1. Connect to MongoDB (Update with your actual URI)
mongoose.connect("mongodb+srv://varsha:varshak07@cluster0.raswubq.mongodb.net/?appName=Cluster0")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error(" MongoDB connection error:", err));

// ✅ 2. Define Mongoose Schemas & Models
const eventSchema = new mongoose.Schema({
  name: String,
  date: String,
  location: String,
});

const bookingSchema = new mongoose.Schema({
  participant: String,
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
});

const Event = mongoose.model('Event', eventSchema);
const Booking = mongoose.model('Booking', bookingSchema);

// ✅ 3. Event Routes

// GET all events
app.get('/events', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add event
app.post('/events/add', async (req, res) => {
  try {
    const { name, date, location } = req.body;
    const newEvent = new Event({ name, date, location });
    await newEvent.save();
    res.json({ message: 'Event added successfully', event: newEvent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single event
app.get('/event/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update event
app.put('/event/:id', async (req, res) => {
  try {
    const { name, date, location } = req.body;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { name, date, location },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event updated successfully', event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE event
app.delete('/event/:id', async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted successfully', deleted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 4. Booking Routes

// GET all bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('eventId');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { participant, eventId } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const newBooking = new Booking({ participant, eventId });
    await newBooking.save();
    res.json({ message: 'Booking created successfully', booking: newBooking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single booking
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update booking
app.put('/api/bookings/:id', async (req, res) => {
  try {
    const { participant } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { participant },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking updated successfully', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking cancelled successfully', deleted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 5. Start server
app.listen(3000, () => {
  console.log(' Synergia Event Booking API running at http://localhost:3000');
});
