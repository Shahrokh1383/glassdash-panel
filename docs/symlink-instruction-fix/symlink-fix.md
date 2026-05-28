## Fixing the Public Storage Symbolic Link (Avatar 404 Error)

**Symptom**  
When loading the application, avatar images return a `404 Not Found` error, even though the file exists on disk (e.g., `storage/app/public/avatars/example.jpg`). The browser console shows `GET http://localhost:8000/storage/avatars/... 404 (Not Found)`.

**Root Cause**  
The `public/storage` symbolic link (or junction) is either missing, broken, or pointing to an incorrect directory. Laravel uses this link to serve files stored in `storage/app/public` via the public web root.

**Environment**  
- Windows (commands shown for Command Prompt, but PowerShell/Git Bash work similarly)  
- Laravel project located at `C:\Users\...\Admin Panel (Demo)\back-end`

---

### Step 1: Verify the Problem

Open a terminal in your `back-end` directory and run:

```cmd
dir public
```

Look for a `<JUNCTION>` entry named `storage`. If it exists, note the target path.  
Check if the symlink actually resolves by running:

```cmd
php -r "var_dump(realpath('public/storage'));"
```

If it returns `bool(false)`, the link is broken.

---

### Step 2: Remove the Broken Link

Delete the existing `public/storage` junction:

```cmd
rmdir public\storage
```

If you get an error that the directory is not empty, force delete:

```cmd
rmdir /S /Q public\storage
```

**Verify removal**:

```cmd
dir public
```

Ensure the `storage` entry is gone.

---

### Step 3: Recreate the Symbolic Link

Run Laravel’s built-in command:

```cmd
php artisan storage:link
```

You should see the message:

```
INFO  The [C:\...\back-end\public\storage] link has been connected to [C:\...\back-end\storage\app/public].
```

---

### Step 4: Verify the Fix

Test the link resolution:

```cmd
php -r "var_dump(realpath('public/storage'), is_dir('public/storage'));"
```

Expected output (paths may differ):

```
string(84) "C:\Users\...\back-end\storage\app\public"
bool(true)
```

Now check the avatar file through the public URL. In your browser, navigate to:

```
http://localhost:8000/storage/avatars/your-avatar-file.jpg
```

(replace `your-avatar-file.jpg` with the actual filename from the database). If the image loads, the fix is successful.

---

### Step 5: Refresh Your Application

Go to your frontend URL (e.g., `http://localhost:5173/dashboard/settings`) and the avatar should appear correctly.

---

### Prevention / Recurrence

Whenever you set up the project on a new machine or after pulling code that includes fresh `storage` files, always run:

```cmd
php artisan storage:link
```

to create the symbolic link. If you get an error saying the file already exists, first remove the broken link and then recreate it, as shown in Steps 2 and 3.

---

### Notes for Deployment

On a production Linux server, the same command creates a proper symlink (no junction). The process is identical:

```bash
php artisan storage:link
```

If the production environment does not allow symlinks, consider an alternative: serve files via a route (less performant) or configure the web server to alias the `storage` directory directly.

---

This instruction covers the complete resolution of the avatar 404 issue caused by a broken public storage symlink.