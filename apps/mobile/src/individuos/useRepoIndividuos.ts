import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { RepoIndividuosSqlite } from './repoSqlite';

export function useRepoIndividuos() {
  const db = useSQLiteContext();
  return useMemo(() => new RepoIndividuosSqlite(db), [db]);
}
