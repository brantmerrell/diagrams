# pastebin

[pastebin.d2](./pastebin.d2)

## Pastebin

The pastebin design. The numbered notes below ([1]-[9]) go with the numbered nodes:

```render d2
direction: down
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./pastebin.d2".layers.1_pastebin
_markdown: null
_quality: null
```

## Notes

[1] **notes: in-scope**

* User enters block of text, receives link
  + expiration configurable, default none
* User enters \"a paste\'s url\" and \"views the contents\"
* User is anonymous
  + Can be or always is?
* Service provides page analytics (ie. monthly visits)
* Service deletes expired pastes
* Service has high availability
  + what tradeoff?

[2] **notes: out-of-scope**

* User registers for account
  + User verifies email
* User logs into a registered account
  + User edits the document
* User configures visibility
* User configures the shortlink

[3] **notes: constraints**

* Pastes are text-only
* Traffic not evenly distributed
* Following a short link should be fast
* 10 million users
* 10 million paste writes per month
* 100 million paste reads per month

[4] **notes: questions**

* MD5 vs Base 62 vs Base 64
* What is being encoded?
* Where is encoding stored?
* What is that base_encode supposed to do?
* "Use a public REST API" - meaning create one?

[5] **Read\n API**

* Queries for uniqueness

[6] **Web\n Server**

* Page view analytics do not need to be realtime
* 10:1 read to write ratio

[7] **Write\n API**

* If no user-supplied URL, generate new
* Saves to SQL DB `pastes` table
* Saves paste data to the Object Store

[8] **Object Store**

* Object Store vs File Server vs NoSQL

[9] **SQL Write Master-Slave**

* 1 MB seq ~ 250 microseconds
* SSD 4x
* disk 80x

## TODO

- TODO: disperse "notes" into diagram(s)
- Commented-out label on the object store path: `label: POST -- is this correct?`

## Related Links
