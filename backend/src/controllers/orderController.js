const db = require('../config/database');

let io;

const setSocketIO = (socketIO) => {
  io = socketIO;
};

const createOrder = (req, res) => {
  const { delivery_address, delivery_lat, delivery_lng, notes, items } = req.body;
  const customer_id = req.user.id;

  if (!delivery_address || !items || items.length === 0) {
    return res.status(400).json({ error: 'Delivery address and items are required' });
  }

  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  const orderSql = `
    INSERT INTO orders (customer_id, delivery_address, delivery_lat, delivery_lng, notes, total_amount)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(orderSql, [customer_id, delivery_address, delivery_lat || null, delivery_lng || null, notes || null, total_amount], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const order_id = this.lastID;

    const itemSql = `
      INSERT INTO order_items (order_id, product_name, quantity, price)
      VALUES (?, ?, ?, ?)
    `;

    const itemPromises = items.map(item => {
      return new Promise((resolve, reject) => {
        db.run(itemSql, [order_id, item.product_name, item.quantity, item.price], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });

    Promise.all(itemPromises)
      .then(() => {
        const selectSql = `
          SELECT o.*, u.name as customer_name, u.phone as customer_phone
          FROM orders o
          JOIN users u ON o.customer_id = u.id
          WHERE o.id = ?
        `;
        db.get(selectSql, [order_id], (err, order) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          const itemsSelectSql = 'SELECT * FROM order_items WHERE order_id = ?';
          db.all(itemsSelectSql, [order_id], (err, orderItems) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            order.items = orderItems;
            if (io) {
              io.emit('order:new', order);
            }
            res.status(201).json({ message: 'Order created successfully', order });
          });
        });
      })
      .catch(err => {
        res.status(500).json({ error: err.message });
      });
  });
};

const getOrders = (req, res) => {
  const { status } = req.query;
  let sql;
  let params = [];

  if (req.user.role === 'customer') {
    sql = `
      SELECT o.*, u.name as driver_name, u.phone as driver_phone
      FROM orders o
      LEFT JOIN users u ON o.driver_id = u.id
      WHERE o.customer_id = ?
    `;
    params = [req.user.id];
    if (status) {
      sql += ' AND o.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY o.created_at DESC';
  } else if (req.user.role === 'driver') {
    if (status === 'pending') {
      sql = `
        SELECT o.*, u.name as customer_name, u.phone as customer_phone
        FROM orders o
        JOIN users u ON o.customer_id = u.id
        WHERE o.status = 'pending'
        ORDER BY o.created_at DESC
      `;
    } else {
      sql = `
        SELECT o.*, u.name as customer_name, u.phone as customer_phone
        FROM orders o
        JOIN users u ON o.customer_id = u.id
        WHERE o.driver_id = ?
      `;
      params = [req.user.id];
      if (status) {
        sql += ' AND o.status = ?';
        params.push(status);
      }
      sql += ' ORDER BY o.created_at DESC';
    }
  } else {
    return res.status(403).json({ error: 'Invalid role' });
  }

  db.all(sql, params, (err, orders) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const orderIds = orders.map(o => o.id);
    if (orderIds.length === 0) {
      return res.json(orders);
    }

    const placeholders = orderIds.map(() => '?').join(',');
    const itemsSql = `SELECT * FROM order_items WHERE order_id IN (${placeholders})`;

    db.all(itemsSql, orderIds, (err, allItems) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const itemsMap = {};
      allItems.forEach(item => {
        if (!itemsMap[item.order_id]) {
          itemsMap[item.order_id] = [];
        }
        itemsMap[item.order_id].push(item);
      });

      orders.forEach(order => {
        order.items = itemsMap[order.id] || [];
      });

      res.json(orders);
    });
  });
};

const getOrderById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT o.*, 
           c.name as customer_name, c.phone as customer_phone,
           d.name as driver_name, d.phone as driver_phone, d.is_online as driver_online
    FROM orders o
    JOIN users c ON o.customer_id = c.id
    LEFT JOIN users d ON o.driver_id = d.id
    WHERE o.id = ?
  `;

  db.get(sql, [id], (err, order) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (req.user.role === 'customer' && order.customer_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (req.user.role === 'driver' && order.driver_id && order.driver_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const itemsSql = 'SELECT * FROM order_items WHERE order_id = ?';
    db.all(itemsSql, [id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      order.items = items;

      if (order.driver_id && io) {
        const locationSql = 'SELECT * FROM driver_locations WHERE driver_id = ?';
        db.get(locationSql, [order.driver_id], (err, location) => {
          if (location) {
            order.driver_location = location;
          }
          res.json(order);
        });
      } else {
        res.json(order);
      }
    });
  });
};

const updateOrderStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pending', 'accepted', 'picked_up', 'in_transit', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const selectSql = 'SELECT * FROM orders WHERE id = ?';
  db.get(selectSql, [id], (err, order) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (req.user.role === 'customer' && order.customer_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (req.user.role === 'driver' && order.driver_id && order.driver_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.user.role === 'customer' && status === 'cancelled' && order.status !== 'pending') {
      return res.status(400).json({ error: 'Can only cancel pending orders' });
    }

    const updateSql = 'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.run(updateSql, [status, id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const updatedSql = `
        SELECT o.*, 
               c.name as customer_name, c.phone as customer_phone,
               d.name as driver_name, d.phone as driver_phone
        FROM orders o
        JOIN users c ON o.customer_id = c.id
        LEFT JOIN users d ON o.driver_id = d.id
        WHERE o.id = ?
      `;
      db.get(updatedSql, [id], (err, updatedOrder) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (io) {
          io.to(`order:${id}`).emit('order:status', updatedOrder);
        }
        res.json({ message: 'Order status updated', order: updatedOrder });
      });
    });
  });
};

const acceptOrder = (req, res) => {
  const { id } = req.params;
  const driver_id = req.user.id;

  const selectSql = 'SELECT * FROM orders WHERE id = ?';
  db.get(selectSql, [id], (err, order) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'Order is not available' });
    }

    const updateSql = 'UPDATE orders SET driver_id = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.run(updateSql, [driver_id, 'accepted', id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const updatedSql = `
        SELECT o.*, 
               c.name as customer_name, c.phone as customer_phone,
               d.name as driver_name, d.phone as driver_phone
        FROM orders o
        JOIN users c ON o.customer_id = c.id
        JOIN users d ON o.driver_id = d.id
        WHERE o.id = ?
      `;
      db.get(updatedSql, [id], (err, updatedOrder) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (io) {
          io.emit('order:accepted', updatedOrder);
        }
        res.json({ message: 'Order accepted', order: updatedOrder });
      });
    });
  });
};

const getAvailableOrders = (req, res) => {
  const sql = `
    SELECT o.*, u.name as customer_name, u.phone as customer_phone
    FROM orders o
    JOIN users u ON o.customer_id = u.id
    WHERE o.status = 'pending'
    ORDER BY o.created_at DESC
  `;

  db.all(sql, [], (err, orders) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const orderIds = orders.map(o => o.id);
    if (orderIds.length === 0) {
      return res.json(orders);
    }

    const placeholders = orderIds.map(() => '?').join(',');
    const itemsSql = `SELECT * FROM order_items WHERE order_id IN (${placeholders})`;

    db.all(itemsSql, orderIds, (err, allItems) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const itemsMap = {};
      allItems.forEach(item => {
        if (!itemsMap[item.order_id]) {
          itemsMap[item.order_id] = [];
        }
        itemsMap[item.order_id].push(item);
      });

      orders.forEach(order => {
        order.items = itemsMap[order.id] || [];
      });

      res.json(orders);
    });
  });
};

const startPickup = (req, res) => {
  const { id } = req.params;

  const sql = 'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND driver_id = ?';
  db.run(sql, ['picked_up', id, req.user.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Order not found or not assigned to you' });
    }
    if (io) {
      io.emit('order:status', { order_id: id, status: 'picked_up' });
    }
    res.json({ message: 'Order picked up successfully' });
  });
};

const completeDelivery = (req, res) => {
  const { id } = req.params;

  const orderSql = 'SELECT * FROM orders WHERE id = ? AND driver_id = ?';
  db.get(orderSql, [id, req.user.id], (err, order) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!order) {
      return res.status(404).json({ error: 'Order not found or not assigned to you' });
    }

    const updateSql = 'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.run(updateSql, ['completed', id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const driverUpdateSql = 'UPDATE users SET total_deliveries = total_deliveries + 1, total_earnings = total_earnings + ? WHERE id = ?';
      db.run(driverUpdateSql, [order.total_amount, req.user.id], function(err) {
        if (err) {
          console.error('Error updating driver stats:', err);
        }
        if (io) {
          io.emit('order:status', { order_id: id, status: 'completed' });
        }
        res.json({ message: 'Order completed successfully' });
      });
    });
  });
};

const getDriverStats = (req, res) => {
  const sql = 'SELECT total_deliveries, total_earnings FROM users WHERE id = ?';
  db.get(sql, [req.user.id], (err, stats) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const today = new Date().toISOString().split('T')[0];
    const todaySql = `
      SELECT COUNT(*) as today_deliveries, SUM(total_amount) as today_earnings
      FROM orders
      WHERE driver_id = ? AND status = 'completed' AND DATE(created_at) = ?
    `;
    db.get(todaySql, [req.user.id, today], (err, todayStats) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        total_deliveries: stats.total_deliveries,
        total_earnings: stats.total_earnings,
        today_deliveries: todayStats.today_deliveries || 0,
        today_earnings: todayStats.today_earnings || 0
      });
    });
  });
};

const updateDriverLocation = (req, res) => {
  const { latitude, longitude } = req.body;
  const driver_id = req.user.id;

  const sql = `
    INSERT OR REPLACE INTO driver_locations (driver_id, latitude, longitude, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
  `;
  db.run(sql, [driver_id, latitude, longitude], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (io) {
      io.emit('driver:location', { driver_id, latitude, longitude });
    }
    res.json({ message: 'Location updated' });
  });
};

const getDriverLocation = (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM driver_locations WHERE driver_id = ?';
  db.get(sql, [id], (err, location) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json(location);
  });
};

module.exports = { 
  setSocketIO, 
  createOrder, 
  getOrders, 
  getOrderById, 
  updateOrderStatus, 
  acceptOrder, 
  getAvailableOrders, 
  startPickup, 
  completeDelivery,
  getDriverStats,
  updateDriverLocation,
  getDriverLocation
};
