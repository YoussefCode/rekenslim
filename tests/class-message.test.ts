import { expect, test } from 'bun:test';
import { classRecipients, classEmailBatch } from '../supabase/functions/send-class-message/message';

test('class mail includes only current student members and deduplicates email addresses', () => {
  expect(classRecipients(['a', 'b', 'c'], [
    { user_id: 'a', role: 'student', email: 'Leerling@example.test' },
    { user_id: 'b', role: 'student', email: 'leerling@example.test' },
    { user_id: 'c', role: 'admin', email: 'admin@example.test' },
    { user_id: 'outside', role: 'student', email: 'outside@example.test' },
  ])).toEqual(['leerling@example.test']);
  expect(classRecipients([], [])).toEqual([]);
});

test('every student gets a separate copy without classmates addresses and content stays text', () => {
  const batch = classEmailBatch(['one@example.test', 'two@example.test'], 'Les <script>', 'Hallo <img src=x> & succes');
  expect(batch.map(mail => mail.to)).toEqual([['one@example.test'], ['two@example.test']]);
  expect(batch[0].html).not.toContain('two@example.test');
  expect(batch[0].html).toContain('&lt;img src=x&gt; &amp; succes');
  expect(batch[0].html).not.toContain('<script>');
  expect(batch[0].reply_to).toBe('info@rekenslim.nl');
});