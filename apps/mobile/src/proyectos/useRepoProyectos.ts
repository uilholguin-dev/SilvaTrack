import { useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';
import { RepoProyectosSqlite } from './repoSqlite';

export function useRepoProyectos() {
  const db = useSQLiteContext();
  return useMemo(() => new RepoProyectosSqlite(db), [db]);
}
