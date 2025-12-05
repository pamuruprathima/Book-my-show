require('dotenv').config(); // Load .env variables
const express = require('express');
const path = require('path');
const sequelize = require('./config/db.config');
const Movie = require('./models/movie.model'); // Needed for frontend movie page

// Route imports
const userRoutes = require('./routes/user.routes');
const adminRoutes = require("./routes/admin.routes");
const roleRoutes = require('./routes/role.routes');
const movieRoutes = require('./routes/movie.routes');
const theatreRoutes = require('./routes/theatre.routes');
const showRoutes = require('./routes/show.routes');
const bookingRoutes = require('./routes/booking.routes');
const paymentRoutes = require('./routes/payment.routes');
const promotionRoutes = require('./routes/promotion.routes');
const reviewRoutes = require('./routes/review.routes');
const actorRoutes = require('./routes/actor.routes');
const seatRoutes = require('./routes/seat.routes');
const viewRoutes = require('./routes/view.routes');
const cityRoutes = require('./routes/city.routes');

const app = express();
const cors = require('cors');
app.use(cors()); // Allow all origins
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
// EJS View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// City selection page
app.get('/', (req, res) => {
  res.render('city'); // views/city.ejs
});

// Movies in selected city
app.get('/movies', (req, res) => {
  const city = req.query.city;
  res.render('movies', { city }); // views/movies.ejs
});

// Movie detail page
app.get('/movies/page/:id', async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).send('Movie not found');
    res.render('movie-page', { movie }); // views/movie-page.ejs
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal server error');
  }
});

// --------------------
// API Routes
// --------------------
app.use('/api/movies', movieRoutes);
app.use('/users', userRoutes);
app.use("/api/admin", adminRoutes);
app.use('/roles', roleRoutes);
app.use('/theatres', theatreRoutes);
app.use('/shows', showRoutes);
app.use('/bookings', bookingRoutes);
app.use('/payments', paymentRoutes);
app.use('/promotions', promotionRoutes);
app.use('/reviews', reviewRoutes);
app.use('/actors', actorRoutes);
app.use('/seats', seatRoutes);
app.use('/cities', cityRoutes);
app.use('/', viewRoutes); // other frontend views

// --------------------
// Database & Server
// --------------------
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected successfully!');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    const PORT = 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err);
  });

// --------------------
// Global Error Handler
// --------------------
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});
