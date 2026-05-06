import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { MongoClient } from 'mongodb'
import fs from 'fs'

const app = new Hono()

const MONGODB_URI = process.env.MONGO_DB_URL
const DB_NAME = 'topicos_dev'
const COLLECTION_NAME = 'provedores'

// Singleton Mongo client
let mongoClient

async function getClient() {
  if (!mongoClient) {
    mongoClient = new MongoClient(MONGODB_URI, { /* options if needed */ })
    await mongoClient.connect()
  }
  return mongoClient
}

app.get('/api/scatter', async (c) => {
  const tecnologia = c.req.query('tecnologia')
  const minVel = Number(c.req.query('minVel') || 0)

  const match = {
    tproduto: "INT"
  }

  if (tecnologia) {
    match.tecnologia = tecnologia
  }

  const client = await getClient()
  const db = client.db(DB_NAME)

  const result = await db.collection('provedores')
    .aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            empresa: "$empresa",
            tecnologia: "$tecnologia"
          },
          qt: { $sum: "$qt" },
          velocidade: { $avg: "$velocidade" }
        }
      },
      {
        $match: {
          velocidade: { $gte: minVel }
        }
      },
      {
        $project: {
          _id: 0,
          empresa: "$_id.empresa",
          tecnologia: "$_id.tecnologia",
          qt: 1,
          velocidade: 1
        }
      },
      { $sort: { qt: -1 } },
      { $limit: 50 }
    ])
    .toArray()

  return c.json(result)
})

app.get('/', async (c) => {
  const html = await fs.promises.readFile('./index.html','utf8')
  return c.html(html)
})


serve({
  fetch: app.fetch,
  port: 5000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
