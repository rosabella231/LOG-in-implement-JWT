const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const router = express.Router();
const PORT = 5000;
const SECRET_KEY = 'your-secret-key'; 

app.use(cors());
app.use(bodyParser.json());


const USERS = [
  { id: 1, username: 'admin', password: 'password123' }
];


router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find(u => u.username === username && u.password === password);

  if (user) {
    const payload = {
      id: user.id,
      username: user.username
    };

    
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

    res.json({
      success: true,
      message: 'Login successful',
      token
    });
  } else {
   
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

router.post('/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  const existingUser = USERS.find(u => u.username === username);
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'User already exists' });
  }

  const newUser = {
    id: USERS.length + 1,
    username,
    password
  };
  USERS.push(newUser);

  res.json({ success: true, message: 'User created', user: newUser });
});

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).send('No authorization token provided');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).send('Token not found');
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
    
      return res.status(403).send('Invalid or expired token');
    }
    req.user = user;
    next();
  });
};


router.get('/protected', verifyToken, (req, res) => {
  res.json({ message: 'Welcome to the protected content!', user: req.user });
});


app.use('/api', router);


app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
