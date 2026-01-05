import React, { useEffect, useState } from 'react';
import { supabase } from '../../integrations/supabase/client';

const AdminAssignCoreClasses: React.FC = () => {
  const [coreClasses, setCoreClasses] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [coreClassName, setCoreClassName] = useState('');
  const [coreClassDesc, setCoreClassDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch all core classes
      const { data: classData } = await supabase
        .from('core_classes')
        .select('*');
      setCoreClasses(classData || []);
      // Fetch all faculty
      const { data: facultyData } = await supabase.from('faculty').select('*');
      setFaculty(facultyData || []);
    };
    fetchData();
  }, [refresh]);

  const handleCreateCoreClass = async () => {
    setLoading(true);
    setMessage('');
    const { data: newClass, error: classError } = await supabase
      .from('core_classes')
      .insert([{ name: coreClassName, description: coreClassDesc }])
      .select()
      .single();
    if (classError || !newClass) {
      setMessage('Error creating core class.');
      setLoading(false);
      return;
    }
    setMessage('Core class created!');
    setCoreClassName('');
    setCoreClassDesc('');
    setRefresh(r => !r);
    setLoading(false);
  };

  const handleAssignFaculty = async (coreClassId: string, facultyId: string) => {
    setLoading(true);
    setMessage('');
    // Assign faculty by updating created_by to faculty's user_id
    const facultyObj = faculty.find((f: any) => f.id === facultyId);
    if (!facultyObj) {
      setMessage('Invalid faculty selection.');
      setLoading(false);
      return;
    }
    await supabase
      .from('core_classes')
      .update({ created_by: facultyObj.user_id })
      .eq('id', coreClassId);
    setMessage('Faculty assigned!');
    setRefresh(r => !r);
    setLoading(false);
  };

  return (
    <div>
      <h2>Create Core Class</h2>
      <div style={{ marginBottom: 24 }}>
        <input
          value={coreClassName}
          onChange={e => setCoreClassName(e.target.value)}
          placeholder="Core Class Name"
        />
        <input
          value={coreClassDesc}
          onChange={e => setCoreClassDesc(e.target.value)}
          placeholder="Description (optional)"
          style={{ marginLeft: 8 }}
        />
        <button onClick={handleCreateCoreClass} disabled={loading || !coreClassName} style={{ marginLeft: 8 }}>
          {loading ? 'Creating...' : 'Create'}
        </button>
      </div>
      <h2>Existing Core Classes</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #ccc', padding: 8 }}>Class Name</th>
            <th style={{ border: '1px solid #ccc', padding: 8 }}>Description</th>
            <th style={{ border: '1px solid #ccc', padding: 8 }}>Assigned Faculty</th>
            <th style={{ border: '1px solid #ccc', padding: 8 }}>Change Faculty</th>
          </tr>
        </thead>
        <tbody>
          {coreClasses.map((coreClass: any) => {
            const assignedFaculty = faculty.find((f: any) => f.user_id === coreClass.created_by);
            return (
              <tr key={coreClass.id}>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{coreClass.name}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>{coreClass.description || ''}</td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>
                  {assignedFaculty ? `${assignedFaculty.full_name} (${assignedFaculty.email})` : 'None'}
                </td>
                <td style={{ border: '1px solid #ccc', padding: 8 }}>
                  <select
                    value={assignedFaculty ? assignedFaculty.id : ''}
                    onChange={e => handleAssignFaculty(coreClass.id, e.target.value)}
                  >
                    <option value=''>Select Faculty</option>
                    {faculty.map((f: any) => (
                      <option key={f.id} value={f.id}>{f.full_name} ({f.email})</option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {message && <div style={{ marginTop: 16 }}>{message}</div>}
    </div>
  );
};

export default AdminAssignCoreClasses;
