import { parseModelWithHost } from '../utils/modelHost';

test('モデル名とパスの大文字小文字を保持する', () => {
  expect(parseModelWithHost('Org/Model:Q4')).toEqual({ model: 'Org/Model:Q4' });
  expect(parseModelWithHost('Org/Model:Q4@HTTP://[::1]:11434/Sub///')).toEqual({
    model: 'Org/Model:Q4',
    host: 'http://[::1]:11434/Sub',
  });
});

test.each([
  '',
  '@https://example.org',
  'm@',
  'm@localhost',
  'm@ftp://example.org',
  'm@http:///path',
  'm@http://localhost:99999',
  'm@https://user@localhost',
  'm@https://example.org?x=1',
  'm@http://localhost/#fragment',
])('不正なモデル指定を拒否する: %s', value => {
  expect(() => parseModelWithHost(value)).toThrow();
});
