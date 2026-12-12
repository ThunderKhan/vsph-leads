"""Pure reporting arithmetic. These are synthetic replay proxies, not human metrics."""
from collections import Counter


def ratio(numerator: int, denominator: int) -> dict:
    if not 0 <= numerator <= denominator:
        raise ValueError('Invalid metric counts')
    return {'numerator': numerator, 'denominator': denominator,
            'value': numerator / denominator if denominator else None}


def summarize(cases: list[dict], observations: list[dict]) -> dict:
    expected = {case['name']: case['expected'] for case in cases}
    if len(expected) != len(cases):
        raise ValueError('Duplicate expected identity')
    by_name = {}
    for row in observations:
        by_name.setdefault(row['name'], []).append(row)
    missing = sorted(set(expected) - set(by_name))
    unexpected = sorted(set(by_name) - set(expected), key=str)
    duplicate_names = sorted((name for name, rows in by_name.items() if len(rows) > 1), key=str)
    # Do not silently discard duplicate or unexpected identities in quality reporting.
    complete = not (missing or unexpected or duplicate_names)
    matrix = {label: dict(Counter(row['outcome'] for name, rows in by_name.items()
                                 if expected.get(name) == label for row in rows))
              for label in ('relevant', 'not relevant', 'inconclusive')}
    labeled_qualified = [row for row in observations
                         if row['outcome'] == 'qualified' and row['name'] in expected]
    relevant = sum(value == 'relevant' for value in expected.values())
    tp_names = {row['name'] for row in labeled_qualified if expected[row['name']] == 'relevant'}
    unknown_names = {name for name, label in expected.items() if label == 'inconclusive'}
    correct_unknown = sum(len(by_name.get(name, [])) == 1 and
                          by_name[name][0]['outcome'] == 'inconclusive' for name in unknown_names)
    ids = [row['company_id'] for row in observations]
    qualified_ids = {row['company_id'] for row in observations if row['outcome'] == 'qualified'}
    return {
        'complete_labeled_corpus': complete,
        'expected_cases': len(cases), 'output_records': len(observations),
        'missing_expected_cases': missing, 'unlabeled_output_names': unexpected,
        'duplicate_output_names': duplicate_names, 'human_reviewed_cases': 0,
        'confusion_matrix': matrix,
        'synthetic_precision_proxy': ratio(sum(expected[row['name']] == 'relevant'
                                                 for row in labeled_qualified), len(labeled_qualified)),
        'synthetic_recall_proxy': ratio(len(tp_names), relevant),
        'synthetic_unknown_handling_proxy': ratio(correct_unknown, len(unknown_names)),
        'duplicate_company_id_rate': ratio(len(ids) - len(set(ids)), len(ids)),
        'qualified_unique_per_returned_unique': ratio(len(qualified_ids), len(set(ids))),
        'human_lead_precision': ratio(0, 0),
        'human_evidence_accuracy': ratio(0, 0),
    }
