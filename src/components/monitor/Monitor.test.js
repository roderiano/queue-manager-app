import React from 'react';
import { act, render } from '@testing-library/react';
import Monitor from './Monitor';
import api from '../../services/api';

jest.mock('../../services/api', () => ({ get: jest.fn() }));

beforeEach(() => {
    window.matchMedia = () => ({ addListener: jest.fn(), removeListener: jest.fn() });
    jest.useFakeTimers();
    api.get.mockReset();
});

afterEach(() => jest.useRealTimers());

test('waits for a response, clears stale calls and stops on unmount', async () => {
    let resolve;
    api.get.mockReturnValueOnce(new Promise(done => { resolve = done; }))
        .mockResolvedValue({ data: [] });
    const screen = render(<Monitor />);
    act(() => { jest.advanceTimersByTime(3000); });
    expect(api.get).toHaveBeenCalledTimes(1);
    await act(async () => { resolve({ data: [{ key: 'A1', place: null }] }); });
    expect(screen.container.textContent).toContain('KEY: A1');
    expect(screen.container.textContent).toContain('PLACE: -');
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(screen.container.textContent).not.toContain('A1');
    screen.unmount();
    act(() => { jest.advanceTimersByTime(3000); });
    expect(api.get).toHaveBeenCalledTimes(2);
});

test('retries after a failure and removes the warning on recovery', async () => {
    api.get.mockRejectedValueOnce(new Error('timeout')).mockResolvedValue({ data: [] });
    const screen = render(<Monitor />);
    await act(async () => { await Promise.resolve(); });
    expect(screen.container.textContent).toContain('Falha ao atualizar');
    act(() => { jest.advanceTimersByTime(4999); });
    expect(api.get).toHaveBeenCalledTimes(1);
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(screen.container.textContent).not.toContain('Falha ao atualizar');
    screen.unmount();
});
