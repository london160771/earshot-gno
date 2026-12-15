# Gate 0 raw evidence (PRD §16)

Run from the Claude Code cloud container on 2026-12-15T00:28Z with curl, and from a headless Chromium page (/gate) served by Vite on localhost.

## Item 1 + 6: RPC URL, chain id, CORS

```
$ curl -s https://rpc.onyx.testnets.gno.land/status | jq '.result.node_info.network, .result.node_info.version'
onyx-1
v1.0.0-rc.0
$ curl -s -D - -o /dev/null -X OPTIONS -H 'Origin: https://example.vercel.app' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type' https://rpc.onyx.testnets.gno.land/
HTTP/2 204 
access-control-allow-headers: content-type
access-control-allow-methods: POST
access-control-allow-origin: *
vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers
$ curl -s https://rpc.gno.land/status | jq '.result.node_info.network, .result.node_info.version'
gnoland-1
v1.0.0-rc.0
$ curl -s -D - -o /dev/null -X OPTIONS -H 'Origin: https://example.vercel.app' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type' https://rpc.gno.land/
HTTP/2 204 
access-control-allow-headers: content-type
access-control-allow-methods: POST
access-control-allow-origin: *
vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers
```

Browser (/gate page, headless Chromium, http://localhost:5173 origin, testnet RPC): `["vm/qrender: OK in 642 ms","vm/qfuncs: OK in 122 ms","vm/qdoc: OK in 185 ms"]`, no console errors.

## Item 6: app realm paths (testnet onyx-1, via vm/qpaths)

```
$ abci_query vm/qpaths 'gno.land/r/g100nm'
gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard
$ abci_query vm/qpaths 'gno.land/r/g1f32n'
gno.land/r/g1f32nmr66mmu8yu3kty2z9y9pvsmwtymx7yz595/tavernbets
```

Raw qrender/qfuncs/qdoc saved next to this file (questboard.*, tavernbets.*).

## Item 4: block time

```
https://rpc.onyx.testnets.gno.land height 1865090 at 2026-12-14T23:21:04.955148830Z ; height 1866090 at 2026-12-15T00:28:12.708081465Z
  1000 blocks = 4028 s -> 4.03 s/block
https://rpc.gno.land height 2290787 at 2026-12-14T23:29:37.636432429Z ; height 2291787 at 2026-12-15T00:28:12.672251318Z
  1000 blocks = 3515 s -> 3.52 s/block
```

## Item 5: @name lookup in r/sys/users via vm/qeval

```
$ abci_query vm/qeval 'gno.land/r/sys/users.ResolveName("moul")'
(&(struct{("g1manfred47kzduec920z88wfr64ylksmdcedlf5" .uverse.address),("moul" string),(false bool)} gno.land/r/sys/users.UserData) *gno.land/r/sys/users.UserData)
(true bool)
$ abci_query vm/qeval 'gno.land/r/sys/users.ResolveName("nobodyxyz")'
(nil *gno.land/r/sys/users.UserData)
(false bool)
$ abci_query vm/qeval 'gno.land/r/sys/users.ResolveAddress("g1manfred47kzduec920z88wfr64ylksmdcedlf5")'
(&(struct{("g1manfred47kzduec920z88wfr64ylksmdcedlf5" .uverse.address),("moul" string),(false bool)} gno.land/r/sys/users.UserData) *gno.land/r/sys/users.UserData)
$ abci_query vm/qeval 'gno.land/r/sys/users.ResolveAddress("g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u")'
(nil *gno.land/r/sys/users.UserData)
$ abci_query bank/balances/g1manfred47kzduec920z88wfr64ylksmdcedlf5
"50086835974ugnot"
```
