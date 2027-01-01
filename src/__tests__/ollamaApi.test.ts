import { chatWithOllama } from '../ollamaApi';

const messages = [{ role: 'user', content: '  こんにちは 🌏  ' }];
const originalEnv = process.env;

afterEach(() => {
  process.env = originalEnv;
  jest.restoreAllMocks();
});

test('モデルごとに接続先を選び、本文にはモデル名だけを送る', async () => {
  process.env = { ...originalEnv, APP_OLLAMA_URL: ' http://localhost:9000/// ' };
  const send = jest
    .spyOn(global, 'fetch')
    .mockImplementation(async () => new Response('{"message":{"content":"応答"},"done":true}\n'));
  const log = jest.spyOn(console, 'log').mockImplementation(() => {});
  const content = jest.fn();
  const done = jest.fn();
  const error = jest.fn();
  for (const model of ['Org/Test:8b@HTTPS://REMOTE.example/Api/', 'local:7b']) {
    await chatWithOllama(model, messages, content, done, error, 0, true);
  }
  expect(send.mock.calls.map(([url]) => url)).toEqual([
    'https://remote.example/Api/api/chat',
    'http://localhost:9000/api/chat',
  ]);
  expect(send.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))).toEqual(
    ['Org/Test:8b', 'local:7b'].map(model => ({
      model,
      messages,
      stream: true,
      options: { temperature: 0 },
    }))
  );
  expect(content).toHaveBeenCalledWith('応答');
  expect(done).toHaveBeenCalledTimes(2);
  expect(error).not.toHaveBeenCalled();
  expect(log).not.toHaveBeenCalled();
});

test('未設定ならローカルへ送り、失敗時には接続先を返す', async () => {
  process.env = { ...originalEnv };
  delete process.env.APP_OLLAMA_URL;
  const send = jest.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
  const error = jest.fn();
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  await chatWithOllama('local', messages, jest.fn(), jest.fn(), error, undefined, true);
  expect(send.mock.calls[0][0]).toBe('http://localhost:11434/api/chat');
  expect(error.mock.calls[0][0].message).toContain('http://localhost:11434');
  expect(error.mock.calls[0][0].message).toContain('offline');
  expect(log).not.toHaveBeenCalled();
});

test('明示した接続先が不正なときは既定ホストにも送らない', async () => {
  const send = jest.spyOn(global, 'fetch').mockRejectedValue(new Error('unexpected'));
  const error = jest.fn();
  await chatWithOllama('local@bad', messages, jest.fn(), jest.fn(), error, undefined, true);
  expect(send).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledTimes(1);
});
