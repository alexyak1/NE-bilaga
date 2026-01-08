# Port Configuration & Access Guide

## Port Summary

| Application | Port | Container | Status |
|------------|------|-----------|--------|
| **yakomoto** (priority) | **8080** | yakimoto_frontend | ✅ Production |
| **yakomoto** backend | 8000 | yakimoto_backend | ✅ Internal |
| **ne-bilaga** (demo) | **8081** | ne-bilaga_nginx | ✅ Demo |

## ✅ No Conflicts!

- **yakomoto** uses port **8080** → `https://yakimoto.se`
- **ne-bilaga** uses port **8081** → `http://46.62.154.96:8081`
- **Different ports = No conflicts!**

## Access Methods

### Current Setup (IP-based)

**NE-bilaga Demo:**
```
http://46.62.154.96:8081
```

**yakomoto (unchanged):**
```
https://yakimoto.se
```

### Option 1: Access via IP (Current - Works Immediately)

✅ **Pros:**
- Works immediately, no DNS setup needed
- Simple for demo purposes
- No additional configuration

❌ **Cons:**
- Not as user-friendly (requires IP + port)
- Not HTTPS (unless you configure reverse proxy)

**Access URL:** `http://46.62.154.96:8081`

---

### Option 2: DNS Subdomain (Recommended for Production Demo)

You can set up a subdomain like `demo.yakimoto.se` or `ne-bilaga.yakimoto.se`:

✅ **Pros:**
- Professional URL
- Can use HTTPS with Let's Encrypt
- Better for sharing/demo

❌ **Cons:**
- Requires DNS configuration
- Requires reverse proxy (nginx) setup

**Example URLs:**
- `https://demo.yakimoto.se`
- `https://ne-bilaga.yakimoto.se`
- `https://test.yakimoto.se`

---

### Option 3: Path-based Routing (Advanced)

Route through main domain with a path:
- `https://yakimoto.se/demo` → ne-bilaga
- `https://yakimoto.se` → yakomoto

This requires nginx reverse proxy configuration on the server.

---

## Recommended Setup for Demo

For a **quick demo**, use **Option 1** (IP-based):
```
http://46.62.154.96:8081
```

For a **professional demo**, use **Option 2** (subdomain):
```
https://demo.yakimoto.se
```

## Setting Up DNS Subdomain (Option 2)

If you want to set up a subdomain, you'll need to:

1. **Add DNS A record:**
   ```
   demo.yakimoto.se → 46.62.154.96
   ```

2. **Configure nginx reverse proxy on server:**
   - Create nginx config that routes `demo.yakimoto.se` to `localhost:8081`
   - Set up SSL certificate with Let's Encrypt

3. **Update ne-bilaga nginx config** to handle the subdomain

Would you like me to create the nginx reverse proxy configuration for a subdomain setup?
