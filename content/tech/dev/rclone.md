This has yet to be completed.

I see when I run `rclone config` the option to edit existing remote or create new remote. However, I have 3 accounts, so I don't know which
```render d2
...@"./rclone.d2".steps.basic
```

So I don't actually know what counts as a "new remote" - does that mean new folder within existing account or new account entirely?

Either way, I ought to rclone new.

What's this client id business?

```render d2
...@"./rclone.d2".steps.client_id
_client_id: {
  class: bookmark
}
```

The instructions for creating one are at https://rclone.org/drive/#making-your-own-client-id, 

```render d2
**.style.text-transform: none
vars: @"../../vars.d2"
vars: {d2-config.layout-engine: elk}
classes: @"../../classes"
classes: @"../../tags"
_google_api_console: {
  label: Google API Console
  class: generic_node
  _projects: {
    label: Projects
    class: generic_node
    _my_first: {
      label: My First Project
      note: |md
      query string ?project=awesome-post-183607
      | {
        class: note
      }
      class: generic_node
      _drive_api: {
        label: Google Drive API
        class: generic_node
        _rclone: {
          label: Project rclone
        }
      }
    }
  }
  _products: {
    label: Products
    class: generic_node
    _drive_api: {
      label: Google Drive API
      class: generic_node
    }
  }
}
```
Alright so this visually describes the source of my confusion. What we have is the Google Console with "Projects" and "Products" existing independently, but to set up product Google Drive API I do it from within my "Google Project", and within that I need my "rclone project." And then I'm supposed to be able to see a project name "rclone" in Google and I can't see it. Is it possible
