import React, { useEffect, useState } from 'react'
import './ManagerPost.css'
import axios from 'axios'

interface Article {
  id: number
  name: string
  image: string
  date: string
  status: string
}

export default function ManagerPost() {
  const [posts, setPosts] = useState<Article[]>([])
  const [showModalBlock, setShowModalBlock] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Article | null>(null)

  // modal thêm/sửa
  const [showModalForm, setShowModalForm] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [titleVal, setTitleVal] = useState('')
  const [imgVal, setImgVal] = useState('')
  const [descVal, setDescVal] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string>('')

  const fetchPosts = () => {
    axios.get('http://localhost:8080/article')
      .then(res => setPosts(res.data))
      .catch(err => console.error('Lỗi khi lấy dữ liệu:', err))
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handleOpenModalBlock = (post: Article) => {
    setSelectedPost(post)
    setShowModalBlock(true)
  }

  const handleConfirmBlock = () => {
    if (!selectedPost) return
    const newStatus = selectedPost.status === 'true' ? 'false' : 'true'
    axios.patch(`http://localhost:8080/article/${selectedPost.id}`, {
      status: newStatus
    })
      .then(() => {
        setShowModalBlock(false)
        setSelectedPost(null)
        fetchPosts()
      })
      .catch(err => console.error('Lỗi khi cập nhật trạng thái:', err))
  }

  const validateForm = () => {
    if (!titleVal.trim() || !imgVal.trim() || !descVal.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ thông tin!')
      return false
    }
    const isDuplicate = posts.some(
      p => p.name.toLowerCase() === titleVal.toLowerCase().trim() && p.id !== editId
    )
    if (isDuplicate) {
      setErrorMsg('Tiêu đề đã tồn tại!')
      return false
    }
    setErrorMsg('')
    return true
  }

  const handleAddPost = () => {
    if (!validateForm()) return
    axios.post('http://localhost:8080/article', {
      name: titleVal,
      image: imgVal,
      date: new Date().toLocaleDateString('vi-VN'),
      status: 'true',
      description: descVal
    })
      .then(() => {
        closeFormModal()
        fetchPosts()
      })
      .catch(err => console.error('Lỗi khi thêm bài viết:', err))
  }

  const handleEditPost = () => {
    if (!validateForm() || editId === null) return
    axios.patch(`http://localhost:8080/article/${editId}`, {
      name: titleVal,
      image: imgVal,
      description: descVal
    })
      .then(() => {
        closeFormModal()
        fetchPosts()
      })
      .catch(err => console.error('Lỗi khi cập nhật bài viết:', err))
  }

  const openAddForm = () => {
    setFormMode('add')
    setTitleVal('')
    setImgVal('')
    setDescVal('')
    setEditId(null)
    setErrorMsg('')
    setShowModalForm(true)
  }

  const openEditForm = (post: Article) => {
    setFormMode('edit')
    setTitleVal(post.name)
    setImgVal(post.image)
    setDescVal((post as any).description || '') // nếu API chưa có trường này thì để rỗng
    setEditId(post.id)
    setErrorMsg('')
    setShowModalForm(true)
  }

  const closeFormModal = () => {
    setShowModalForm(false)
    setTitleVal('')
    setImgVal('')
    setDescVal('')
    setEditId(null)
    setErrorMsg('')
  }

  return (
    <div className="container">
      <div className="toolbar">
        <div className="search-area">
          <input type="text" placeholder="Nhập từ khoá tìm kiếm" />
          <select>
            <option value="">Lọc bài viết</option>
            <option value="published">Đã xuất bản</option>
            <option value="blocked">Đã chặn</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={openAddForm}>Thêm mới bài viết</button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Tiêu đề</th>
              <th>Hình ảnh</th>
              <th>Ngày viết</th>
              <th>Trạng thái</th>
              <th>Chức năng</th>
            </tr>
          </thead>
          <tbody>
            { posts.length > 0 ? (
              posts.map((post, index) => (
                <tr key={post.id}>
                  <td>{index + 1}</td>
                  <td>{post.name}</td>
                  <td>
                    {post.image ? (
                      <img src={post.image} alt={post.name} />
                    ) : (
                      <div className="no-image"></div>
                    )}
                  </td>
                  <td>{post.date}</td>
                  <td>
                    {post.status === 'true' ? (
                      <span className="status success">Đã xuất bản</span>
                    ) : (
                      <span className="status danger">Đã chặn</span>
                    )}
                  </td>
                  <td>
                    <button onClick={() => handleOpenModalBlock(post)}>
                      {post.status === 'true' ? 'Chặn' : 'Bỏ chặn'}
                    </button>
                    <button className="btn btn-info" onClick={() => openEditForm(post)}>Sửa</button>
                    <button className="btn btn-danger">Xóa</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* modal chặn */}
      {showModalBlock && selectedPost && (
        <div className="modal">
          <div className="modal-content">
            <h3>Xác nhận</h3>
            <p>Bạn có chắc chắn muốn {selectedPost.status === 'true' ? 'ngừng xuất bản' : 'xuất bản lại'} bài viết?</p>
            <div className="modal-actions">
              <button onClick={() => setShowModalBlock(false)}>Hủy</button>
              <button onClick={handleConfirmBlock}>Xác nhận</button>
            </div>
          </div>
        </div>
      )}

      {/* modal thêm/sửa */}
      {showModalForm && (
        <div className="modal">
          <div className="modal-content">
            <h3>{formMode === 'add' ? 'Thêm mới bài viết' : 'Cập nhật bài viết'}</h3>
            <div className="form-group">
              <label>Tiêu đề</label>
              <input value={titleVal} onChange={e => setTitleVal(e.target.value)} type="text" />
            </div>
            <div className="form-group">
              <label>Hình ảnh</label>
              <input value={imgVal} onChange={e => setImgVal(e.target.value)} type="text" />
            </div>
            <div className="form-group">
              <label>Nội dung</label>
              <textarea value={descVal} onChange={e => setDescVal(e.target.value)} rows={4}></textarea>
            </div>
            {errorMsg && <p style={{color:'red',marginTop:'6px'}}>{errorMsg}</p>}
            <div className="modal-actions">
              <button onClick={closeFormModal}>Hủy</button>
              <button onClick={formMode === 'add' ? handleAddPost : handleEditPost}>
                {formMode === 'add' ? 'Xuất bản' : 'Cập nhật'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
