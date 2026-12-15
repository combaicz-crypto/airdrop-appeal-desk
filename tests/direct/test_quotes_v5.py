"""v5: descriptive evidence quotes (fixed post-processing) and deploy timestamp in the decoded explorer header."""
import json

import test_appeals as h
from test_appeals import EV1, setup, file, judge, resp


def _module(c):
    import sys
    return sys.modules[type(c).__module__]


def test_header_quote_is_replaced_by_descriptive_sentence(direct_deploy, direct_vm, direct_alice):
    c = setup(direct_deploy, direct_vm, direct_alice)
    m = _module(c)
    page = ("Deploy transaction 0xabc from 0x123 deployed contract 0x456 at 2026-12-14T22:52:55+00:00 (UTC).\n"
            "This demonstration project is released under the GNU General Public License version 3, not under the MIT License.\n")
    out = m._descriptive_quote("Deploy transaction 0xabc from 0x123 deployed contract 0x456", page, "The project is released under the MIT license.")
    assert out.startswith("This demonstration project is released under the GNU General Public License")


def test_descriptive_quote_is_kept(direct_deploy, direct_vm, direct_alice):
    c = setup(direct_deploy, direct_vm, direct_alice)
    m = _module(c)
    assert m._descriptive_quote("Public repository with the full source code.", "anything", "rule") == "Public repository with the full source code."


def test_empty_quote_without_matching_sentence_stays_empty(direct_deploy, direct_vm, direct_alice):
    c = setup(direct_deploy, direct_vm, direct_alice)
    m = _module(c)
    assert m._descriptive_quote("", "short.", "The project is released under the MIT license.") == ""


def test_denied_rule_gets_descriptive_quote_end_to_end(direct_deploy, direct_vm, direct_alice):
    c = setup(direct_deploy, direct_vm, direct_alice)
    file(c, rules=["The project is released under the MIT license."])
    body = "<html><body><p>Deploy transaction 0xabc from 0xdef deployed contract 0x123.</p><p>" + \
        "This repository is released under the GNU General Public License version 3, not under the MIT License. " * 3 + "</p></body></html>"
    llm = resp({1: "YES"}, [(1, "OWNED", {1: ("CONTRADICTS", "Deploy transaction 0xabc from 0xdef deployed contract 0x123.")})])
    r = judge(c, direct_vm, ev_pages={EV1: body}, llm_json=llm)
    assert (r["verdict"], r["reason_code"]) == ("DENIED", "RULE_NOT_MET")
    assert r["rules"][0]["evidence_quote"].startswith("This repository is released under the GNU General Public License")
