from tct024_metrics import ratio, summarize


def test_undefined_and_valid_ratio():
    assert ratio(0, 0)['value'] is None
    assert ratio(3, 4)['value'] == 0.75


def test_false_positive_unknown_and_missing_are_visible():
    cases = [{'name': 'a', 'expected': 'relevant'}, {'name': 'b', 'expected': 'not relevant'},
             {'name': 'c', 'expected': 'inconclusive'}, {'name': 'd', 'expected': 'relevant'}]
    rows = [{'name': 'a', 'company_id': '1', 'outcome': 'qualified'},
            {'name': 'b', 'company_id': '2', 'outcome': 'qualified'},
            {'name': 'c', 'company_id': '3', 'outcome': 'inconclusive'}]
    result = summarize(cases, rows)
    assert result['synthetic_precision_proxy'] == ratio(1, 2)
    assert result['synthetic_recall_proxy'] == ratio(1, 2)
    assert result['synthetic_unknown_handling_proxy'] == ratio(1, 1)
    assert not result['complete_labeled_corpus']
    assert result['missing_expected_cases'] == ['d']
    assert result['human_lead_precision']['value'] is None


def test_duplicate_records_preserved():
    cases = [{'name': 'a', 'expected': 'relevant'}]
    rows = [{'name': 'a', 'company_id': '1', 'outcome': 'qualified'}] * 2
    result = summarize(cases, rows)
    assert not result['complete_labeled_corpus']
    assert result['duplicate_company_id_rate'] == ratio(1, 2)
    assert result['synthetic_recall_proxy'] == ratio(1, 1)


def test_empty_run_never_reports_perfect_precision():
    result = summarize([{'name': 'a', 'expected': 'relevant'}], [])
    assert result['synthetic_precision_proxy']['value'] is None
    assert result['synthetic_recall_proxy'] == ratio(0, 1)
    assert not result['complete_labeled_corpus']
