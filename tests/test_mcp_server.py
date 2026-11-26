#!/usr/bin/env python3
"""
End-to-end automated test suite for the Your Company OS Discovery MCP server.
Verifies:
1. server.json and package.json schema validity and alignment
2. Zero em-dashes/en-dashes and zero leaked confidential wholesale buy-in prices
3. Live stdio JSON-RPC 2.0 transport (initialize, notifications/initialized, ping,
   tools/list, tools/call on all 4 tools + error handling, resources/list, resources/read)
4. Live Streamable HTTP JSON-RPC 2.0 transport (GET /health + POST /mcp)
"""

import json
import os
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BIN = ROOT / "bin" / "yourcompanyos-discovery-mcp.mjs"
SERVER_JSON = ROOT / "server.json"
PACKAGE_JSON = ROOT / "package.json"


def assert_eq(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: expected {expected!r}, got {actual!r}")


def check_manifests_and_hygiene():
    server_cfg = json.loads(SERVER_JSON.read_text(encoding="utf-8"))
    pkg_cfg = json.loads(PACKAGE_JSON.read_text(encoding="utf-8"))

    assert_eq(server_cfg["name"], "app.yourcompanyos/discovery", "server.json name")
    assert_eq(pkg_cfg["mcpName"], server_cfg["name"], "package.json mcpName matches server.json")
    assert_eq(server_cfg["version"], pkg_cfg["version"], "version alignment")
    assert server_cfg["$schema"].startswith("https://static.modelcontextprotocol.io/schemas/"), "valid $schema URL"
    assert len(server_cfg["packages"]) >= 1, "at least one package declared"
    assert server_cfg["packages"][0]["registryType"] == "npm", "npm registryType"
    assert server_cfg["packages"][0]["identifier"] == pkg_cfg["name"], "npm identifier alignment"
    assert len(server_cfg["remotes"]) >= 1, "remote streamable-http endpoint declared"
    assert server_cfg["remotes"][0]["type"] == "streamable-http", "streamable-http remote type"

    # Hygiene check across all package files: 0 em-dashes / en-dashes, 0 wholesale buy-in leaks
    forbidden_patterns = [
        ("em-dash/en-dash", re.compile(r"[—–]")),
        ("wholesale-900", re.compile(r"€\s*900|EUR\s*900", re.IGNORECASE)),
        ("wholesale-1200", re.compile(r"€\s*1\.?200|EUR\s*1\.?200", re.IGNORECASE)),
        ("wholesale-299", re.compile(r"€\s*299|EUR\s*299", re.IGNORECASE)),
    ]
    for path in list(ROOT.rglob("*.mjs")) + list(ROOT.rglob("*.json")) + list(ROOT.rglob("*.md")):
        text = path.read_text(encoding="utf-8")
        for label, pat in forbidden_patterns:
            match = pat.search(text)
            if match:
                raise AssertionError(f"Hygiene failure ({label}) in {path.name}: {match.group(0)!r}")

    print("[PASS] Manifest schema alignment & hygiene checks (0 em-dashes, 0 wholesale leaks)")


def send_stdio(proc, payload):
    proc.stdin.write(json.dumps(payload) + "\n")
    proc.stdin.flush()
    if "id" not in payload:
        return None
    line = proc.stdout.readline()
    if not line:
        stderr_out = proc.stderr.read()
        raise RuntimeError(f"EOF on stdio for {payload['method']}. stderr={stderr_out}")
    return json.loads(line)


def test_stdio_transport():
    proc = subprocess.Popen(
        ["node", str(BIN)],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        bufsize=1,
    )
    try:
        # 1. initialize
        init_res = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {
                    "protocolVersion": "2025-11-25",
                    "capabilities": {},
                    "clientInfo": {"name": "test-harness", "version": "1.0.0"},
                },
            },
        )
        assert_eq(init_res["result"]["protocolVersion"], "2025-11-25", "stdio protocolVersion")
        assert_eq(init_res["result"]["serverInfo"]["name"], "app.yourcompanyos/discovery", "stdio serverInfo.name")

        # 2. notifications/initialized (no response expected)
        send_stdio(proc, {"jsonrpc": "2.0", "method": "notifications/initialized"})

        # 3. ping
        ping_res = send_stdio(proc, {"jsonrpc": "2.0", "id": 2, "method": "ping"})
        assert_eq(ping_res["result"], {}, "stdio ping")

        # 4. tools/list
        tools_res = send_stdio(proc, {"jsonrpc": "2.0", "id": 3, "method": "tools/list"})
        tool_names = [t["name"] for t in tools_res["result"]["tools"]]
        assert_eq(
            tool_names,
            [
                "get_ecosystem_overview",
                "find_vertical_os_partner",
                "get_direct_mkb_pricing",
                "check_eu_compliance_options",
            ],
            "stdio tools/list",
        )

        # 5. tools/call -> get_ecosystem_overview
        ov_res = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 4,
                "method": "tools/call",
                "params": {"name": "get_ecosystem_overview", "arguments": {"language": "nl"}},
            },
        )
        ov_data = ov_res["result"]["structuredContent"]
        assert_eq(ov_data["maker"]["kvk"], "42044785", "overview KvK")
        assert_eq(ov_data["flagshipProduct"]["uniformStoreName"], "Your Company OS by Match-AI", "overview store name")
        assert_eq(len(ov_data["certifiedVerticalOsPartners"]), 3, "3 vertical partners")

        # 6. tools/call -> find_vertical_os_partner (marketing, sales, gym, direct SME, partner)
        cases = [
            ({"industry": "marketingbureau"}, "certified_vertical_os_partner", "Your Marketing OS"),
            ({"industry": "B2B sales team"}, "certified_vertical_os_partner", "Your Sales OS"),
            ({"industry": "sportschool"}, "certified_vertical_os_partner", "Your Gym OS"),
            ({"industry": "onbekend", "sbi_code": "9313"}, "certified_vertical_os_partner", "Your Gym OS"),
            ({"industry": "installatiebedrijf"}, "direct_sme_match_ai", None),
            ({"industry": "accountancy", "intent": "become_partner"}, "partner_program", None),
        ]
        for idx, (arguments, expected_route, expected_os) in enumerate(cases, start=10):
            res = send_stdio(
                proc,
                {
                    "jsonrpc": "2.0",
                    "id": idx,
                    "method": "tools/call",
                    "params": {"name": "find_vertical_os_partner", "arguments": arguments},
                },
            )
            data = res["result"]["structuredContent"]
            assert_eq(data["routeType"], expected_route, f"routeType for {arguments}")
            if expected_os:
                assert_eq(data["partner"]["osName"], expected_os, f"osName for {arguments}")

        # 7. tools/call -> get_direct_mkb_pricing
        pr_res = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 20,
                "method": "tools/call",
                "params": {
                    "name": "get_direct_mkb_pricing",
                    "arguments": {"team_logins": 4, "include_eu_model_route": True},
                },
            },
        )
        pr_data = pr_res["result"]["structuredContent"]
        assert_eq(pr_data["pilot"]["oneTimePriceEurExclVat"], 499, "pilot EUR 499")
        assert_eq(pr_data["euOnlyModelsAddonPercent"], 25, "EU model route +25%")
        assert_eq(pr_data["estimate"]["recommendedTier"], "Team", "4 logins -> Team")
        assert_eq(pr_data["estimate"]["euOnlyModelsAddonPercent"], 25, "estimate EU +25%")
        assert_eq(pr_data["estimate"]["euAddonPer4WeeksEurExclVat"], 249.75, "25% of 999 = 249.75")
        assert_eq(pr_data["estimate"]["estimatedRecurringTotalPer4WeeksEurExclVat"], 1248.75, "999 * 1.25 = 1248.75")

        # 8. tools/call -> check_eu_compliance_options
        eu_res = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 21,
                "method": "tools/call",
                "params": {
                    "name": "check_eu_compliance_options",
                    "arguments": {"requirement_level": "strict_eea_only"},
                },
            },
        )
        eu_data = eu_res["result"]["structuredContent"]
        assert "Hosting op servers in Duitsland (Hetzner EU)" in eu_data["officialSummaryNl"], "exact EU wording"
        assert "+25% extra" in eu_data["officialSummaryNl"], "exact +25% EU model route wording"
        assert "+25% surcharge" in eu_data["officialSummaryEn"], "exact +25% EN EU model route wording"
        assert "499" not in eu_data["officialSummaryNl"] and "499" not in eu_data["officialSummaryEn"], "no EUR 499 on EU route"
        assert_eq(eu_data["euOnlyModelRoute"]["euOnlyModelsAddonPercent"], 25, "EU compliance percent = 25")

        # 9. resources/list & resources/read
        rlist = send_stdio(proc, {"jsonrpc": "2.0", "id": 22, "method": "resources/list"})
        assert_eq(len(rlist["result"]["resources"]), 2, "2 resources listed")
        rread = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 23,
                "method": "resources/read",
                "params": {"uri": "yourcompanyos://compliance/eu-policy"},
            },
        )
        assert "Hetzner" in rread["result"]["contents"][0]["text"], "resource read Hetzner"

        # 10. Error handling for unknown tool
        err_res = send_stdio(
            proc,
            {
                "jsonrpc": "2.0",
                "id": 24,
                "method": "tools/call",
                "params": {"name": "non_existent_tool", "arguments": {}},
            },
        )
        assert_eq(err_res["error"]["code"], -32601, "unknown tool error code")

        print("[PASS] Live stdio JSON-RPC 2.0 transport (initialize, ping, tools/list, all 4 tools/call, resources, errors)")
    finally:
        proc.terminate()
        proc.wait(timeout=5)


def pick_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def http_post_json(url, payload):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


def test_http_transport():
    port = pick_free_port()
    proc = subprocess.Popen(
        ["node", str(BIN), "--http", "--port", str(port), "--host", "127.0.0.1"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        health_url = f"http://127.0.0.1:{port}/health"
        mcp_url = f"http://127.0.0.1:{port}/mcp"

        # Wait until listening
        for _ in range(30):
            try:
                with urllib.request.urlopen(health_url, timeout=1) as resp:
                    if resp.status == 200:
                        health = json.loads(resp.read().decode("utf-8"))
                        assert_eq(health["status"], "ok", "http /health status")
                        assert_eq(health["toolsCount"], 4, "http /health toolsCount")
                        break
            except Exception:
                time.sleep(0.1)
        else:
            raise RuntimeError("HTTP MCP server did not start in time")

        status, init_res = http_post_json(
            mcp_url,
            {
                "jsonrpc": "2.0",
                "id": 100,
                "method": "initialize",
                "params": {"protocolVersion": "2025-11-25", "capabilities": {}},
            },
        )
        assert_eq(status, 200, "http initialize status")
        assert_eq(init_res["result"]["serverInfo"]["name"], "app.yourcompanyos/discovery", "http serverInfo")

        status, tools_res = http_post_json(
            mcp_url, {"jsonrpc": "2.0", "id": 101, "method": "tools/list"}
        )
        assert_eq(status, 200, "http tools/list status")
        assert_eq(len(tools_res["result"]["tools"]), 4, "http 4 tools")

        status, call_res = http_post_json(
            mcp_url,
            {
                "jsonrpc": "2.0",
                "id": 102,
                "method": "tools/call",
                "params": {
                    "name": "find_vertical_os_partner",
                    "arguments": {"industry": "sportschool", "sbi_code": "9313"},
                },
            },
        )
        assert_eq(status, 200, "http tools/call status")
        assert_eq(call_res["result"]["structuredContent"]["partner"]["osName"], "Your Gym OS", "http Gym OS routing")

        print(f"[PASS] Live Streamable HTTP JSON-RPC 2.0 transport on 127.0.0.1:{port} (/health, initialize, tools/list, tools/call)")
    finally:
        proc.terminate()
        proc.wait(timeout=5)


if __name__ == "__main__":
    check_manifests_and_hygiene()
    test_stdio_transport()
    test_http_transport()
    print("ALL MCP SERVER TESTS PASSED.")
