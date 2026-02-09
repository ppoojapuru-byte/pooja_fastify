// CommonJs
const fastify = require('fastify')({
  logger: true
})
const pool=require('./db/pool.js')
const fastifyStatic = require('@fastify/static')


// Register fastify-static to serve static files
const path = require('path');

//registger view engine
fastify.register(require('@fastify/view'), {
  engine:{ejs:require('ejs')},
  root:path.join(__dirname,'views')
})

fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
  prefix: '/public/',
});

fastify.register(require('@fastify/formbody'));


// Serve index.html at root
fastify.get('/', (request, reply) => {
  reply.view('login.ejs',{currentUser:"daniel"}); // index.html must be in the 'public' directory
});

// Handle login POST
fastify.post('/login', async (request, reply) => {
  const { user_name, passwords } = request.body;

  if (!user_name || !passwords) {
    return reply.view('login.ejs', {
      error: 'All fields are required'
    });
  }

  // TEMP check (for testing)
  if (user_name === 'Poia' && passwords === '123456') {
    return reply.redirect('/users');
  }

  return reply.view('login.ejs', {
    error: 'Invalid username or password'
  });
});

fastify.get('/users', async(request, reply) => {
 
  try{
    const roles=await pool.query('SELECT * FROM roles')
 return reply.view('users.ejs', { currentUser: "daniel",roles:roles.rows})
  }catch(err){
    console.error(err)
    return reply.status(500).send('Server Error')
  }
})

fastify.get('/products', async (req, reply) => {
  try {
    const result = await pool.query('SELECT * FROM product');
    return reply.view('products.ejs', { products: result.rows });
  } catch (err) {
    console.log(err);
    reply.status(500).send('Server Error');
  }
});

// Handle create user POST
fastify.post('/users/create', async (req, reply) => {
  try {
    const { user_name, passwords, role_id } = req.body;

    if (!user_name || !passwords || !role_id) {
      return reply.code(400).send({
        success: false,
        message: 'All fields are required'
      });
    }

    return reply.send({
      success: true,
      message: 'User created successfully'
    });

  } catch (err) {
    return reply.code(500).send({
      success: false,
      message: err.message
    });
  }
});

// Show address page
fastify.get('/address', async (req, reply) => {
  return reply.view('address.ejs', { currentUser: 'daniel' });
});

// Create address
fastify.post('/address/create', async (req, reply) => {
  try {
    const { street, city, pincode } = req.body;

    if (!street || !city || !pincode) {
      return reply.code(400).send({
        success: false,
        message: 'All fields are required'
      });
    }

    return reply.send({
      success: true,
      message: 'Address created successfully'
    });

  } catch (err) {
    return reply.code(500).send({
      success: false,
      message: err.message
    });
  }
});

// Logout route
fastify.get('/logout', async (request, reply) => {
  reply.clearCookie('token', { path: '/' });
  return reply.redirect('/users');
});

fastify.ready(err => {
  if (err) throw err

  fastify.listen({ port: 3000 }, (err, address) => {
    if (err) throw err
    fastify.log.info(`server listening on ${address}`)
  })
})
