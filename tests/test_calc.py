import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import fetch_prices as fp  # noqa: E402


class TestPricingPipeline(unittest.TestCase):
    def test_to_per_million(self):
        self.assertEqual(fp.to_per_million("0.000002"), 2.0)
        self.assertEqual(fp.to_per_million("0.000010"), 10.0)
        self.assertIsNone(fp.to_per_million("-1"))
        self.assertIsNone(fp.to_per_million(None))
        self.assertIsNone(fp.to_per_million("bad"))

    def test_normalize_and_diff(self):
        prev = fp.normalize_models([
            {
                "id": "acme/model-a",
                "name": "Model A",
                "context_length": 200000,
                "pricing": {"prompt": "0.000003", "completion": "0.000015", "input_cache_read": "0.0000003"},
            },
            {
                "id": "acme/model-old",
                "name": "Old Model",
                "context_length": 128000,
                "pricing": {"prompt": "0.000001", "completion": "0.000002"},
            },
        ])
        curr = fp.normalize_models([
            {
                "id": "acme/model-a",
                "name": "Model A",
                "context_length": 200000,
                "pricing": {"prompt": "0.000002", "completion": "0.000015", "input_cache_read": "0.0000002"},
            },
            {
                "id": "acme/model-new",
                "name": "New Model",
                "context_length": 1000000,
                "pricing": {"prompt": "0.0000005", "completion": "0.0000025"},
            },
        ])
        diff = fp.compute_diff(prev, curr, "2026-12-21")
        self.assertEqual(diff["added_count"], 1)
        self.assertEqual(diff["added"][0]["id"], "acme/model-new")
        self.assertEqual(diff["removed_count"], 1)
        self.assertEqual(diff["removed"][0]["id"], "acme/model-old")
        self.assertEqual(diff["price_change_count"], 1)
        self.assertEqual(diff["price_changes"][0]["changes"]["prompt_per_1m"], {"old": 3.0, "new": 2.0})

    def test_snapshot_files_valid(self):
        latest = json.loads((ROOT / "data/models-latest.json").read_text(encoding="utf-8"))
        self.assertGreater(latest["model_count"], 100)
        self.assertEqual(latest["model_count"], len(latest["models"]))
        for m in latest["models"]:
            self.assertGreaterEqual(m["prompt_per_1m"], 0)
            self.assertGreaterEqual(m["completion_per_1m"], 0)

        plans = json.loads((ROOT / "data/plans.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(plans["plans"]), 5)
        for p in plans["plans"]:
            self.assertGreater(p["monthly_usd"], 0)
            self.assertTrue(p["source_url"].startswith("https://"))

        changelog = json.loads((ROOT / "data/changelog.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(changelog["entries"]), 1)

    def test_breakeven_math_reference(self):
        # Reference check: claude-sonnet-5.5 style ($2 in, $10 out, $0.10 cache read, $2.50 cache write)
        days, turns = 22, 40
        total_turns = days * turns  # 880
        cw_cost = total_turns * 4000 / 1_000_000 * 2.50
        cr_cost = total_turns * 28000 / 1_000_000 * 0.10
        out_cost = total_turns * 1200 / 1_000_000 * 10.0
        monthly = cw_cost + cr_cost + out_cost
        self.assertAlmostEqual(monthly, 8.80 + 2.464 + 10.56, places=4)


if __name__ == "__main__":
    unittest.main()
